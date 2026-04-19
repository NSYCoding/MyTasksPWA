import { useState } from "react"

export default function VideoContainer({ activeVideoTodo, onClearVideo }) {
    const [isExpanded, setIsExpanded] = useState(true)

    return (
        <div className="flex h-full w-full flex-col justify-between rounded-3xl border border-white/20 bg-slate-900/70 p-5 text-white shadow-2xl backdrop-blur-sm">
            <div className="flex items-start justify-between gap-4">
                <div>
                    <p className="text-xs uppercase tracking-[0.3em] text-emerald-300">Task video</p>
                    <h2 className="mt-2 text-2xl font-semibold">Attach media to a todo</h2>
                </div>
                <button
                    type="button"
                    onClick={() => setIsExpanded((currentValue) => !currentValue)}
                    className="rounded-full border border-white/20 px-3 py-1 text-sm text-white transition hover:bg-white/10"
                >
                    {isExpanded ? 'Hide' : 'Show'}
                </button>
            </div>

            {isExpanded && (
                <div className="mt-6 space-y-4 text-sm text-slate-200">
                    {activeVideoTodo?.videoSource?.url ? (
                        <div className="space-y-3">
                            <div className="flex items-center justify-between gap-3">
                                <p className="truncate text-sm text-slate-100">Now playing: {activeVideoTodo.title ?? 'Untitled todo'}</p>
                                <button
                                    type="button"
                                    onClick={() => onClearVideo?.()}
                                    className="rounded-lg border border-white/20 px-2.5 py-1 text-xs text-white hover:bg-white/10"
                                >
                                    Clear
                                </button>
                            </div>

                            <div className="overflow-hidden rounded-2xl border border-white/10 bg-black">
                                {activeVideoTodo.videoSource.type === 'file' ? (
                                    <video
                                        className="h-auto w-full max-h-88"
                                        controls
                                        src={activeVideoTodo.videoSource.url}
                                    />
                                ) : (
                                    <iframe
                                        className="aspect-video w-full"
                                        src={activeVideoTodo.videoSource.url}
                                        title={activeVideoTodo.title ?? 'Todo video'}
                                        frameBorder="0"
                                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                                        allowFullScreen
                                    />
                                )}
                            </div>
                        </div>
                    ) : (
                        <>
                            <p>
                                Add a YouTube URL or upload a video when creating a task, then press Watch to play it here.
                            </p>
                            <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                                <p className="font-medium text-white">What works now</p>
                                <ul className="mt-2 space-y-2 text-slate-300">
                                    <li>YouTube links are converted into an embed automatically.</li>
                                    <li>Uploaded videos are stored with the todo record.</li>
                                    <li>Each task plays in this top-left panel.</li>
                                </ul>
                            </div>
                        </>
                    )}
                </div>
            )}
        </div>
    )
}