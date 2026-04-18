import ThreeMonthAgenda from "../components/ThreeMonthAgenda";
import TodoList from "../components/TodoList";

export default function Todo() {
    return (
        <main className="flex relative overflow-x-hidden h-screen flex-col font-mono">
            <section className="h-[50vh] flex w-screen">
                <section className="flex relative h-[50vh] w-[65vw] items-center bg-amber-400 justify-center">
                </section>
                <section className="flex relative h-[50vh] w-[35vw] bg-emerald-400 items-center justify-center">
                    <TodoList />
                </section>
            </section>
            <section className="h-[50vh] relative bg-mauve-700 w-screen flex items-center justify-center">
                <ThreeMonthAgenda />
            </section>
        </main>
    )
}