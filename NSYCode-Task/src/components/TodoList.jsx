import { useState, useEffect } from "react"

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
        const transaction = db.transaction('todos', 'readwrite')
        const store = transaction.objectStore('todos')

        await new Promise((resolve, reject) => {
            const deleteRequest = store.delete(todoId)
            deleteRequest.onsuccess = () => resolve()
            deleteRequest.onerror = () => reject(deleteRequest.error)
        })

        db.close()
        window.dispatchEvent(new Event('todos-updated'))
    }

    return (
        <section className="absolute flex md:p-10 p-5 text-black items-start justify-start top-0 left-0 w-full m-5">
            {todos.length === 0 ? (
                <p className="text-gray-500">No todos saved in IndexedDB yet.</p>
            ) : (
                <ul className="space-y-2 overflow-y-scroll h-[50vh]">
                    {todos.map((todo) => (
                        <li key={todo.id} className="flex items-center justify-between bg-white p-3 rounded shadow gap-10">
                            <div>
                                <p className="font-semibold">{todo.title ?? 'Untitled todo'}</p>
                                {todo.dueDate && (
                                    <p className="text-sm text-gray-500">
                                        {new Date(todo.dueDate).toDateString()}
                                    </p>
                                )}
                            </div>
                            <button
                                onClick={() => handleDeleteTodo(todo.id)}
                                className="bg-red-500 text-white px-3 py-1 rounded text-sm hover:bg-red-600"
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