import { useState, useEffect, useRef } from "react";

const monthNames = [
    'January',
    'February',
    'March',
    'April',
    'May',
    'June',
    'July',
    'August',
    'September',
    'October',
    'November',
    'December',
]

const weekdayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

function getDateKey(dateValue) {
    const date = new Date(dateValue)
    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const day = String(date.getDate()).padStart(2, '0')
    return `${year}-${month}-${day}`
}

function openTodosDb() {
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

function getMonthData(year, monthIndex) {
    const firstDay = new Date(year, monthIndex, 1)
    const daysInMonth = new Date(year, monthIndex + 1, 0).getDate()
    const leadingEmptyCells = firstDay.getDay()

    const dates = [
        ...Array.from({ length: leadingEmptyCells }, () => null),
        ...Array.from({ length: daysInMonth }, (_, index) =>
            new Date(year, monthIndex, index + 1)
        ),
    ]

    return {
        month: firstDay.getMonth(),
        year: firstDay.getFullYear(),
        dates,
    }
}

export default function ThreeMonthAgenda() {
    const [isModalOpen, setIsModalOpen] = useState(false)
    const [selectedDate, setSelectedDate] = useState(null)
    const [clickedDates, setClickedDates] = useState(new Set())
    const [todos, setTodos] = useState([])
    const addModalRef = useRef(null)

    const today = new Date()
    const currentMonth = today.getMonth()
    const currentYear = today.getFullYear()

    const monthOne = getMonthData(currentYear, currentMonth)
    const monthTwo = getMonthData(currentYear, currentMonth + 1)
    const monthThree = getMonthData(currentYear, currentMonth + 2)

    useEffect(() => {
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

        loadTodos().catch((error) => {
            console.error('Failed to load todos from IndexedDB:', error)
        })

        const handleTodosUpdated = () => {
            loadTodos().catch((error) => {
                console.error('Failed to reload todos from IndexedDB:', error)
            })
        }

        window.addEventListener('todos-updated', handleTodosUpdated)
        return () => {
            window.removeEventListener('todos-updated', handleTodosUpdated)
        }
    }, [])

    useEffect(() => {
        const loadClickedDates = async () => {
            const db = await openTodosDb()
            const transaction = db.transaction('clickedDates', 'readonly')
            const store = transaction.objectStore('clickedDates')

            const data = await new Promise((resolve, reject) => {
                const getAllRequest = store.getAll()
                getAllRequest.onsuccess = () => resolve(getAllRequest.result)
                getAllRequest.onerror = () => reject(getAllRequest.error)
            })

            const dateSet = new Set(data.map((item) => getDateKey(item.dateKey)))
            setClickedDates(dateSet)
            db.close()
        }

        loadClickedDates().catch((error) => {
            console.error('Failed to load clicked dates from IndexedDB:', error)
        })
    }, [])

    useEffect(() => {
        if (isModalOpen) {
            addModalRef.current?.focus()
        }
    }, [isModalOpen])

    useEffect(() => {
        const saveClickedDates = async () => {
            const db = await openTodosDb()
            const transaction = db.transaction('clickedDates', 'readwrite')
            const store = transaction.objectStore('clickedDates')

            await new Promise((resolve, reject) => {
                const clearRequest = store.clear()
                clearRequest.onsuccess = () => resolve()
                clearRequest.onerror = () => reject(clearRequest.error)
            })

            for (const dateKey of clickedDates) {
                await new Promise((resolve, reject) => {
                    const addRequest = store.add({ dateKey, clicked: true })
                    addRequest.onsuccess = () => resolve()
                    addRequest.onerror = () => reject(addRequest.error)
                })
            }

            db.close()
        }

        saveClickedDates().catch((error) => {
            console.error('Failed to save clicked dates to IndexedDB:', error)
        })
    }, [clickedDates])

    const handleOpenModal = (day) => {
        if (!day) {
            return
        }

        const dateKey = getDateKey(day)
        setClickedDates((prev) => new Set([...prev, dateKey]))

        setSelectedDate(day)
        setIsModalOpen(true)
    }

    const handleCloseModal = () => {
        setIsModalOpen(false)
        setSelectedDate(null)
    }

    const hasToDoOnDate = (day) => {
        if (!day) return false
        const dayKey = getDateKey(day)
        return todos.some((todo) => {
            if (!todo.dueDate) return false
            return getDateKey(todo.dueDate) === dayKey
        })
    }

    const onSubmitTodo = async (e) => {
        e.preventDefault()

        const formData = new FormData(e.target)
        const title = String(formData.get('title') || '').trim()

        if (!title) {
            return
        }

        const db = await openTodosDb()
        const transaction = db.transaction('todos', 'readwrite')
        const store = transaction.objectStore('todos')

        await new Promise((resolve, reject) => {
            const addRequest = store.add({
                title,
                dueDate: selectedDate ? selectedDate.toISOString() : null,
                completed: false,
                createdAt: new Date().toISOString(),
            })

            addRequest.onsuccess = () => resolve()
            addRequest.onerror = () => reject(addRequest.error)
        })

        db.close()
        window.dispatchEvent(new Event('todos-updated'))
        e.target.reset()
        handleCloseModal()
    }

    return (
        <section className="w-full max-w-7xl">
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 xl:grid-cols-3">
            <section className="rounded-3xl bg-white/10 p-4 text-white shadow-lg backdrop-blur-sm sm:p-5">
                <h2 className="mb-4 text-lg font-semibold sm:text-xl">{monthNames[monthOne.month]} {monthOne.year}</h2>
                <div className="grid grid-cols-7 gap-1 text-[0.65rem] sm:gap-2 sm:text-xs">
                    {weekdayNames.map((weekday) => (
                        <div key={weekday}>{weekday}</div>
                    ))}
                    {monthOne.dates.map((day, index) => {
                        const dateKey = day ? getDateKey(day) : null
                        const isClicked = dateKey && clickedDates.has(dateKey)
                        const hasTodo = hasToDoOnDate(day)
                        const isCurrentDay =
                            day &&
                            day.getDate() === today.getDate() &&
                            day.getMonth() === today.getMonth() &&
                            day.getFullYear() === today.getFullYear()
                        const isSelected = day && selectedDate && day.getTime() === selectedDate.getTime()
                        
                        return (
                            <button
                                type="button"
                                id="addTodo"
                                onClick={() => handleOpenModal(day)} 
                                className={`aspect-square min-h-8 w-full rounded-full border-2 border-solid border-white text-xs font-medium flex items-center justify-center transition-colors sm:text-sm ${
                                    isSelected ? 'bg-blue-500 text-white' : isCurrentDay ? 'bg-green-500 text-white' : (isClicked || hasTodo) ? 'bg-red-500 text-white' : ''
                                }`}
                                key={dateKey || `empty-${index}`}
                            >
                                {day ? day.getDate() : ''}
                            </button>
                        )
                    })}
                </div>
            </section>
            <section className="rounded-3xl bg-white/10 p-4 text-white shadow-lg backdrop-blur-sm sm:p-5">
                <h2 className="mb-4 text-lg font-semibold sm:text-xl">{monthNames[monthTwo.month]} {monthTwo.year}</h2>
                <div className="grid grid-cols-7 gap-1 text-[0.65rem] sm:gap-2 sm:text-xs">
                    {weekdayNames.map((weekday) => (
                        <div key={weekday}>{weekday}</div>
                    ))}
                    {monthTwo.dates.map((day, index) => {
                        const dateKey = day ? getDateKey(day) : null
                        const isClicked = dateKey && clickedDates.has(dateKey)
                        const hasTodo = hasToDoOnDate(day)
                        const isSelected = day && selectedDate && day.getTime() === selectedDate.getTime()
                        
                        return (
                            <button 
                                type="button"
                                id="addTodo"
                                onClick={() => handleOpenModal(day)} 
                                className={`aspect-square min-h-8 w-full rounded-full border-2 border-solid border-white text-xs font-medium flex items-center justify-center transition-colors sm:text-sm ${
                                    isSelected ? 'bg-blue-500 text-white' : (isClicked || hasTodo) ? 'bg-red-500 text-white' : ''
                                }`}
                                key={dateKey || `empty-${index}`}
                            >
                                {day ? day.getDate() : ''}
                            </button>
                        )
                    })}
                </div>
            </section>
            <section className="rounded-3xl bg-white/10 p-4 text-white shadow-lg backdrop-blur-sm sm:p-5">
                <h2 className="mb-4 text-lg font-semibold sm:text-xl">{monthNames[monthThree.month]} {monthThree.year}</h2>
                <div className="grid grid-cols-7 gap-1 text-[0.65rem] sm:gap-2 sm:text-xs">
                    {weekdayNames.map((weekday) => (
                        <div key={weekday}>{weekday}</div>
                    ))}
                    {monthThree.dates.map((day, index) => {
                        const dateKey = day ? getDateKey(day) : null
                        const isClicked = dateKey && clickedDates.has(dateKey)
                        const hasTodo = hasToDoOnDate(day)
                        const isSelected = day && selectedDate && day.getTime() === selectedDate.getTime()
                        
                        return (
                            <button 
                                type="button"
                                id="addTodo"
                                onClick={() => handleOpenModal(day)} 
                                className={`aspect-square min-h-8 w-full rounded-full border-2 border-solid border-white text-xs font-medium flex items-center justify-center transition-colors sm:text-sm ${
                                    isSelected ? 'bg-blue-500 text-white' : (isClicked || hasTodo) ? 'bg-red-500 text-white' : ''
                                }`}
                                key={dateKey || `empty-${index}`}
                            >
                                {day ? day.getDate() : ''}
                            </button>
                        )
                    })}
                </div>
            </section>
            </div>
            {isModalOpen && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center">
                    <section className="w-[min(92vw,28rem)] rounded-2xl bg-white p-5 shadow-xl">
                        <h3 className="mb-2 text-black">Add Todo</h3>
                        <p className="mb-4 text-sm text-gray-600">
                            {selectedDate ? selectedDate.toDateString() : 'No date selected'}
                        </p>
                        <form onSubmit={onSubmitTodo} className="flex flex-col justify-center text-black">
                            <input name="title" ref={addModalRef} type="text" placeholder="Todo title" className="mb-4 rounded-xl border border-gray-300 p-3" />
                            <div className="flex flex-col gap-2 sm:flex-row">
                                <button type="submit" className="rounded-xl bg-blue-500 px-4 py-2 text-white">Add Todo</button>
                                <button type="button" onClick={handleCloseModal} className="rounded-xl bg-gray-300 px-4 py-2 text-black">Cancel</button>
                            </div>
                        </form>
                    </section>
                </div>
            )}
        </section>
    )
}