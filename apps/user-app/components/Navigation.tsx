"use client"
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import { Icon, IconName } from "./Icons";
import { Logo } from "./Logo";
import { ThemeToggle } from "./ThemeToggle";

const LINKS: { href: string; label: string; short: string; icon: IconName }[] = [
    { href: "/dashboard", label: "Home", short: "Home", icon: "home" },
    { href: "/transfer", label: "Add money", short: "Add", icon: "plus" },
    { href: "/p2p", label: "Send money", short: "Send", icon: "send" },
    { href: "/requests", label: "Request money", short: "Request", icon: "down" },
    { href: "/transactions", label: "Transactions", short: "History", icon: "clock" },
];

const logout = () => signOut({ callbackUrl: "/signin" });

export function Navigation({ name, number }: { name: string | null; number: string }) {
    const pathname = usePathname();
    const display = name || number;

    return <>
        <aside className="fixed inset-y-0 left-0 hidden w-64 flex-col border-r border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-4 lg:flex">
            <div className="flex items-center justify-between">
                <Link href="/dashboard" className="px-2 py-3"><Logo /></Link>
                <ThemeToggle />
            </div>
            <nav aria-label="Main" className="mt-6 flex flex-col gap-1">
                {LINKS.map(link => {
                    const active = pathname === link.href;
                    return <Link key={link.href} href={link.href} aria-current={active ? "page" : undefined}
                        className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${active ? "bg-brand-50 dark:bg-brand-900/40 text-brand-700 dark:text-brand-200" : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-100"}`}>
                        <Icon name={link.icon} />
                        {link.label}
                    </Link>
                })}
            </nav>
            <div className="mt-auto flex items-center gap-3 border-t border-slate-100 dark:border-slate-800 pt-4">
                <Link href="/profile" title="Profile" aria-current={pathname === "/profile" ? "page" : undefined} className="flex min-w-0 flex-1 items-center gap-3 rounded-xl p-1 hover:bg-slate-100 dark:hover:bg-slate-800">
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-brand-100 dark:bg-brand-900/70 font-semibold uppercase text-brand-700 dark:text-brand-200">{display.charAt(0)}</span>
                    <span className="min-w-0">
                        <span className="block truncate text-sm font-semibold capitalize">{name || "My wallet"}</span>
                        <span className="block truncate text-xs text-slate-500 dark:text-slate-400">{number}</span>
                    </span>
                </Link>
                <button type="button" onClick={logout} aria-label="Log out" title="Log out" className="rounded-lg p-2 text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-100">
                    <Icon name="logout" />
                </button>
            </div>
        </aside>

        <header className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 dark:border-slate-700 bg-white/90 dark:bg-slate-900/90 px-4 py-3 backdrop-blur lg:hidden">
            <Link href="/dashboard"><Logo /></Link>
            <div className="flex items-center gap-2">
                <ThemeToggle />
                <Link href="/profile" aria-label="Profile" className="grid h-9 w-9 place-items-center rounded-full bg-brand-100 dark:bg-brand-900/70 text-sm font-semibold uppercase text-brand-700 dark:text-brand-200">{display.charAt(0)}</Link>
                <button type="button" onClick={logout} aria-label="Log out" className="rounded-lg p-2 text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800">
                    <Icon name="logout" />
                </button>
            </div>
        </header>

        <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-10 grid grid-cols-5 border-t border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 pb-[env(safe-area-inset-bottom)] lg:hidden">
            {LINKS.map(link => {
                const active = pathname === link.href;
                return <Link key={link.href} href={link.href} aria-current={active ? "page" : undefined}
                    className={`flex flex-col items-center gap-1 py-2.5 text-xs font-medium ${active ? "text-brand-700 dark:text-brand-200" : "text-slate-500 dark:text-slate-400"}`}>
                    <Icon name={link.icon} />
                    {link.short}
                </Link>
            })}
        </nav>
    </>
}
