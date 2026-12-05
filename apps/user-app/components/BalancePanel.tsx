import Link from "next/link";
import { formatINR } from "../app/lib/format";
import { Icon } from "./Icons";

export function BalancePanel({ amount, locked, actions = false }: { amount: number; locked: number; actions?: boolean }) {
    return <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-brand-600 via-brand-700 to-brand-900 p-6 text-white shadow-card sm:p-8">
        <div aria-hidden="true" className="absolute -right-10 -top-16 h-56 w-56 rounded-full bg-white/10" />
        <div aria-hidden="true" className="absolute -bottom-24 right-24 h-48 w-48 rounded-full bg-white/5" />
        <div className="relative">
            <p className="text-sm text-brand-100">Available balance</p>
            <p className="mt-2 break-words text-4xl font-bold tabular-nums tracking-tight sm:text-5xl">{formatINR(amount)}</p>
            {locked > 0 && <p className="mt-2 text-sm text-brand-100">{formatINR(locked)} locked, {formatINR(amount + locked)} total</p>}
            {actions && <div className="mt-6 flex flex-wrap gap-3">
                <Link href="/transfer" className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-brand-700 hover:bg-brand-50">
                    <Icon name="plus" className="h-4 w-4" /> Add money
                </Link>
                <Link href="/p2p" className="inline-flex items-center gap-2 rounded-xl bg-white/15 px-4 py-2.5 text-sm font-semibold text-white ring-1 ring-white/30 hover:bg-white/25">
                    <Icon name="send" className="h-4 w-4" /> Send money
                </Link>
            </div>}
        </div>
    </section>
}
