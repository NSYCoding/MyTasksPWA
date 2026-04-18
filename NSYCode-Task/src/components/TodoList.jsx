import { useState, useEffect } from "react"

function getDateKey(dateValue) {
    const date = new Date(dateValue)
    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const day = String(date.getDate()).padStart(2, '0')
    return `${year}-${month}-${day}`
}

function matchesSameDay(dateValue, dateKey) {
    return getDateKey(dateValue) === dateKey
}

export default function TodoList() {
    const [todos, setTodos] = useState([])

    useEffect(() => {
        const openTodosDb = () => {
            return new Promise((resolve, reject) => {
                const request = indexedDB.open('mytasks-db', 2)

                request.onupgradeneeded = () => {
                    const db = request.result
                    if (!db.objectStoreNames.contains('todos')) {
                        db.createObjectStore('todos', { keyPath: 'id', autoIncrement: true })
                    }
                    if (!db.objectStoreNames.contains('clickedDates')) {
                        db.createObjectStore('clickedDates', { keyPath: 'dateKey' })
                    }
                }

                request.onsuccess = () => resolve(request.result)
                request.onerror = () => reject(request.error)
            })
        }

        const loadTodos = async () => {
            const db = await openTodosDb()
            const transaction = db.transaction('todos', 'readonly')
            const store = transaction.objectStore('todos')

            const data = await new Promise((resolve, reject) => {
                const getAllRequest = store.getAll()
                getAllRequest.onsuccess = () => resolve(getAllRequest.result)
                getAllRequest.onerror = () => reject(getAllRequest.error)
            })

            setTodos(data)
            db.close()
        }

        const handleTodosUpdated = () => {
            loadTodos().catch((error) => {
                console.error('Failed to reload todos from IndexedDB:', error)
            })
        }

        loadTodos().catch((error) => {
            console.error('Failed to load todos from IndexedDB:', error);
        })

        window.addEventListener('todos-updated', handleTodosUpdated)

        return () => {
            window.removeEventListener('todos-updated', handleTodosUpdated)
        }
    }, [])

    const handleDeleteTodo = async (todoId) => {
        const openTodosDb = () => {
            return new Promise((resolve, reject) => {
                const request = indexedDB.open('mytasks-db', 2)
                request.onsuccess = () => resolve(request.result)
                request.onerror = () => reject(request.error)
            })
        }

        const db = await openTodosDb()
        const todosTransaction = db.transaction('todos', 'readwrite')
        const todosStore = todosTransaction.objectStore('todos')

        const todoToDelete = await new Promise((resolve, reject) => {
            const getRequest = todosStore.get(todoId)
            getRequest.onsuccess = () => resolve(getRequest.result)
            getRequest.onerror = () => reject(getRequest.error)
        })

        await new Promise((resolve, reject) => {
            const deleteRequest = todosStore.delete(todoId)
            deleteRequest.onsuccess = () => resolve()
            deleteRequest.onerror = () => reject(deleteRequest.error)
        })

        const dueDateKey = todoToDelete?.dueDate ? getDateKey(todoToDelete.dueDate) : null

        if (dueDateKey) {
            const remainingTodos = await new Promise((resolve, reject) => {
                const readonlyTransaction = db.transaction('todos', 'readonly')
                const readonlyStore = readonlyTransaction.objectStore('todos')
                const getAllRequest = readonlyStore.getAll()
                getAllRequest.onsuccess = () => resolve(getAllRequest.result)
                getAllRequest.onerror = () => reject(getAllRequest.error)
            })

            const stillHasTodosOnDate = remainingTodos.some((todo) => {
                if (!todo.dueDate) return false
                return getDateKey(todo.dueDate) === dueDateKey
            })

            if (!stillHasTodosOnDate) {
                const clickedDatesRecords = await new Promise((resolve, reject) => {
                    const clickedDatesTransaction = db.transaction('clickedDates', 'readonly')
                    const clickedDatesStore = clickedDatesTransaction.objectStore('clickedDates')
                    const getAllRequest = clickedDatesStore.getAll()
                    getAllRequest.onsuccess = () => resolve(getAllRequest.result)
                    getAllRequest.onerror = () => reject(getAllRequest.error)
                })

                const matchingDateKeys = clickedDatesRecords
                    .map((record) => record.dateKey)
                    .filter((dateKey) => matchesSameDay(dateKey, dueDateKey))

                if (matchingDateKeys.length > 0) {
                    const clickedDatesTransaction = db.transaction('clickedDates', 'readwrite')
                    const clickedDatesStore = clickedDatesTransaction.objectStore('clickedDates')

                    await Promise.all(
                        matchingDateKeys.map((dateKey) => new Promise((resolve, reject) => {
                            const deleteRequest = clickedDatesStore.delete(dateKey)
                            deleteRequest.onsuccess = () => resolve()
                            deleteRequest.onerror = () => reject(deleteRequest.error)
                        }))
                    )
                }
            }
        }

        db.close()
        window.dispatchEvent(new Event('todos-updated'))
    }

    return (
        <section className="w-full max-w-full text-black">
            {todos.length === 0 ? (
                <p className="rounded-2xl bg-white/80 p-4 text-sm text-gray-600 shadow-sm sm:text-base">
                    No todos saved in IndexedDB yet.
                </p>
            ) : (
                <ul className="max-h-[34vh] space-y-3 overflow-y-auto pr-1 sm:max-h-[40vh] lg:max-h-[58vh]">
                    {todos.map((todo) => (
                        <li key={todo.id} className="flex flex-col gap-3 rounded-2xl bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:gap-6">
                            <div className="min-w-0">
                                <p className="break-words font-semibold">{todo.title ?? 'Untitled todo'}</p>
                                {todo.dueDate && (
                                    <p className="text-sm text-gray-500">
                                        {new Date(todo.dueDate).toDateString()}
                                    </p>
                                )}
                            </div>
                            <button
                                onClick={() => handleDeleteTodo(todo.id)}
                                className="w-full rounded-xl bg-red-500 px-4 py-2 text-sm text-white hover:bg-red-600 sm:w-auto"
                            >
                                Delete
                            </button>
                        </li>
                    ))}
                </ul>
            )}
        </section>
    )
}