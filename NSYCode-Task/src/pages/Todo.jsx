import { useState } from "react";
import ThreeMonthAgenda from "../components/ThreeMonthAgenda";
import TodoList from "../components/TodoList";
import VideoContainer from "../components/VideoContainer";

export default function Todo() {
    const [activeVideoTodo, setActiveVideoTodo] = useState(null)
    const [selectedDate, setSelectedDate] = useState(null)
    const appSlides = [
        { id: 'video', label: 'Video container' },
        { id: 'notes', label: 'Notes app' },
        { id: 'projects', label: 'Project relations app' },
    ]
    const [activeSlideIndex, setActiveSlideIndex] = useState(0)

    const handlePreviousSlide = () => {
        setActiveSlideIndex((currentIndex) =>
            currentIndex === 0 ? appSlides.length - 1 : currentIndex - 1
        )
    }

    const handleNextSlide = () => {
        setActiveSlideIndex((currentIndex) =>
            currentIndex === appSlides.length - 1 ? 0 : currentIndex + 1
        )
    }

    return (
        <main className="min-h-screen w-full overflow-x-hidden bg-slate-950 font-mono text-white">
            <section className="grid min-h-[42vh] grid-cols-1 lg:grid-cols-[minmax(0,1.35fr)_minmax(320px,0.85fr)]">
                <section className="hidden min-h-[42vh] items-center justify-center bg-amber-400 px-4 py-6 lg:flex flex-col">
                    <VideoContainer
                        activeVideoTodo={activeVideoTodo}
                        onClearVideo={() => setActiveVideoTodo(null)}
                    />
                    <div className="mt-4 flex w-full max-w-md items-center gap-3 rounded-2xl bg-amber-100 px-4 py-4 text-black sm:text-base">
                        <button
                            type="button"
                            onClick={handlePreviousSlide}
                            className="rounded-xl bg-amber-300 px-3 py-2 text-sm font-semibold hover:bg-amber-400"
                            aria-label="Previous app"
                        >
                            Prev
                        </button>

                        <div className="flex min-w-0 flex-1 flex-col items-center gap-2">
                            <p className="truncate text-sm font-semibold text-amber-900">{appSlides[activeSlideIndex].label}</p>
                            <div className="flex items-center gap-2">
                                {appSlides.map((slide, index) => (
                                    <button
                                        key={slide.id}
                                        type="button"
                                        onClick={() => setActiveSlideIndex(index)}
                                        className="transition-transform hover:scale-105"
                                        aria-label={`Open ${slide.label}`}
                                    >
                                        <svg width="28" height="28" viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
                                            <circle cx="100" cy="100" r="80" fill={index === activeSlideIndex ? "#16a34a" : "#86efac"} />
                                        </svg>
                                    </button>
                                ))}
                            </div>
                        </div>

                        <button
                            type="button"
                            onClick={handleNextSlide}
                            className="rounded-xl bg-amber-300 px-3 py-2 text-sm font-semibold hover:bg-amber-400"
                            aria-label="Next app"
                        >
                            Next
                        </button>
                    </div>
                </section>
                <section className="flex min-h-[42vh] items-center justify-center bg-emerald-400 px-4 py-6 sm:px-6 lg:px-8">
                    <TodoList
                        onWatchVideo={setActiveVideoTodo}
                        activeVideoTodoId={activeVideoTodo?.id ?? null}
                        selectedDate={selectedDate}
                    />
                </section>
            </section>
            <section className="flex min-h-[58vh] w-full items-start justify-center bg-mauve-700 px-4 py-6 sm:px-6 lg:px-8">
                <ThreeMonthAgenda
                    selectedDate={selectedDate}
                    onSelectDate={(date) => {
                        setSelectedDate(date)
                        setActiveVideoTodo(null)
                    }}
                />
            </section>
        </main>
    )
}