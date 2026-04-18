import ThreeMonthAgenda from "../components/ThreeMonthAgenda";
import TodoList from "../components/TodoList";

export default function Todo() {
    return (
        <main className="min-h-screen w-full overflow-x-hidden bg-slate-950 font-mono text-white">
            <section className="grid min-h-[42vh] grid-cols-1 lg:grid-cols-[minmax(0,1.35fr)_minmax(320px,0.85fr)]">
                <section className="hidden min-h-[42vh] items-center justify-center bg-amber-400 px-4 py-6 lg:flex">
                </section>
                <section className="flex min-h-[42vh] items-center justify-center bg-emerald-400 px-4 py-6 sm:px-6 lg:px-8">
                    <TodoList />
                </section>
            </section>
            <section className="flex min-h-[58vh] w-full items-start justify-center bg-mauve-700 px-4 py-6 sm:px-6 lg:px-8">
                <ThreeMonthAgenda />
            </section>
        </main>
    )
}