export default function Loading() {
    return <div role="status" className="animate-pulse space-y-6">
        <span className="sr-only">Loading</span>
        <div className="h-9 w-48 rounded-lg bg-slate-200 dark:bg-slate-700" />
        <div className="h-44 rounded-2xl bg-slate-200 dark:bg-slate-700" />
        <div className="h-64 rounded-2xl bg-slate-200 dark:bg-slate-700" />
    </div>
}
