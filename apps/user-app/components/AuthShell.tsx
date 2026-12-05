import Image from "next/image";
import { demoMode } from "../app/lib/simulator";
import friends from "../public/home-pay-friends-right.webp";
import { Logo } from "./Logo";
import { ThemeToggle } from "./ThemeToggle";

export function AuthShell({ title, subtitle, children }: { title: string; subtitle: string; children: React.ReactNode }) {
    return <main className="grid min-h-screen lg:grid-cols-2 relative">
        <ThemeToggle className="absolute right-4 top-4" />
        <div className="hidden flex-col justify-between bg-gradient-to-br from-brand-600 to-brand-900 p-12 text-white lg:flex">
            <Logo light />
            <Image src={friends} alt="Friends paying each other" priority className="mx-auto h-auto max-h-[55vh] w-auto rounded-3xl shadow-2xl" />
            <div>
                <p className="text-3xl font-bold tracking-tight">Pay friends in seconds.</p>
                <p className="mt-2 text-brand-100">Add money from your bank and send it with just a phone number.</p>
            </div>
        </div>
        <div className="flex flex-col items-center justify-center px-6 py-12">
            <div className="w-full max-w-sm">
                <div className="mb-10 lg:hidden"><Logo /></div>
                <h1 className="text-3xl font-bold tracking-tight">{title}</h1>
                <p className="mb-8 mt-2 text-sm text-slate-500 dark:text-slate-400">{subtitle}</p>
                {children}
                {demoMode() && <p className="mt-6 rounded-xl bg-amber-50 dark:bg-amber-950 px-4 py-3 text-xs text-amber-800 dark:text-amber-200">This is a demo with play money. Do not enter real personal or banking details, or a password you use elsewhere.</p>}
            </div>
        </div>
    </main>
}
