export function Logo({ light = false }: { light?: boolean }) {
    return <span className={`flex items-center gap-2 text-lg font-bold tracking-tight ${light ? "text-white" : "text-slate-900"}`}>
        <span className={`grid h-8 w-8 place-items-center rounded-lg text-sm ${light ? "bg-white text-brand-700" : "bg-brand-600 text-white"}`}>T</span>
        Transafer
    </span>
}
