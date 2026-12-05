import { Jost } from "next/font/google";

const jost = Jost({ subsets: ["latin"], weight: "600" });

// The mark: a rupee inside a shield, for money kept safe. Keep in step with app/icon.svg.
export function LogoMark({ className = "h-9 w-9" }: { className?: string }) {
    return <svg aria-hidden="true" viewBox="0 0 64 64" className={`shrink-0 ${className}`}>
        <rect width="64" height="64" rx="16" fill="#6a51a6" />
        <path d="M32 11 50 17.5V31c0 11.5-7.5 18.5-18 22.5C21.5 49.5 14 42.5 14 31V17.5Z" fill="#31254f" transform="translate(2.2 2.2)" />
        <path d="M32 11 50 17.5V31c0 11.5-7.5 18.5-18 22.5C21.5 49.5 14 42.5 14 31V17.5Z" fill="#ffffff" />
        <path d="M23.5 21.5h17M23.5 28h17M23.5 21.5h4.5c5 0 8.5 2.6 8.5 6.5s-3.5 6.5-8.5 6.5h-4.5L35.5 45.5" fill="none" stroke="#6a51a6" strokeWidth="3.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
}

export function Logo({ light = false }: { light?: boolean }) {
    return <span className={`${jost.className} flex items-center gap-2.5 text-xl tracking-tight ${light ? "text-white" : "text-slate-900 dark:text-slate-100"}`}>
        <LogoMark className={`h-9 w-9 ${light ? "rounded-[25%] ring-1 ring-white/25" : "dark:rounded-[25%] dark:ring-1 dark:ring-white/15"}`} />
        TranSafer
    </span>
}
