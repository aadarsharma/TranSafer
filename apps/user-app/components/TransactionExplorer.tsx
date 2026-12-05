"use client"
import { FormEvent, useEffect, useRef, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Card } from "@repo/ui/card";
import { filterQuery, PAGE_SIZE } from "../app/lib/filters";
import type { Activity } from "../app/lib/types";
import { ActivityList } from "./ActivityList";
import { Icon } from "./Icons";

const FILTERS = [
    { value: undefined, label: "All" },
    { value: "deposit", label: "Deposits" },
    { value: "sent", label: "Sent" },
    { value: "received", label: "Received" },
] as const;

const BUTTON = "rounded-xl px-4 py-2 text-sm font-semibold";

// Filters live in the URL, so the server returns one page at a time and views can be bookmarked
export function TransactionExplorer({ items, total, page, pages, kind, search }: {
    items: Activity[]; total: number; page: number; pages: number; kind?: Activity["kind"]; search: string;
}) {
    const router = useRouter();
    const [query, setQuery] = useState(search);
    const [pending, startTransition] = useTransition();
    const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
    useEffect(() => () => clearTimeout(timer.current), []);

    function show(next: { kind?: string; search?: string }) {
        clearTimeout(timer.current);
        startTransition(() => router.replace(`/transactions${filterQuery(next)}`, { scroll: false }));
    }

    function type(value: string) {
        setQuery(value);
        clearTimeout(timer.current);
        timer.current = setTimeout(() => show({ kind, search: value.trim() }), 350);
    }

    function submit(e: FormEvent) {
        e.preventDefault();
        show({ kind, search: query.trim() });
    }

    const filtered = Boolean(kind || search);
    const first = (page - 1) * PAGE_SIZE + 1;
    const pageLink = (target: number, label: string) => target >= 1 && target <= pages
        ? <Link href={`/transactions${filterQuery({ kind, search, page: target })}`} className={`${BUTTON} border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800`}>{label}</Link>
        : <span aria-disabled="true" className={`${BUTTON} border border-slate-200 text-slate-400 opacity-50 dark:border-slate-700 dark:text-slate-500`}>{label}</span>;

    return <Card>
        <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div role="group" aria-label="Filter by type" className="flex gap-1 overflow-x-auto rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
                {FILTERS.map(f => <button key={f.label} type="button" aria-pressed={kind === f.value} onClick={() => show({ kind: f.value, search: query.trim() })}
                    className={`flex-1 whitespace-nowrap rounded-lg px-3 py-1.5 text-sm font-medium transition ${kind === f.value ? "bg-white text-slate-900 shadow-sm dark:bg-slate-900 dark:text-slate-100" : "text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100"}`}>
                    {f.label}
                </button>)}
            </div>
            <form role="search" onSubmit={submit}>
                <label className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 focus-within:border-brand-500 focus-within:ring-4 focus-within:ring-brand-100 dark:border-slate-700 dark:focus-within:ring-brand-900">
                    <Icon name="search" className="h-4 w-4 text-slate-400 dark:text-slate-500" />
                    <span className="sr-only">Search transactions</span>
                    <input type="search" value={query} maxLength={60} onChange={e => type(e.target.value)} placeholder="Search name, number, bank or note" className="w-full bg-transparent py-2 text-sm outline-none sm:w-64" />
                </label>
            </form>
        </div>
        <div aria-busy={pending} className={pending ? "opacity-60 transition-opacity" : ""}>
            <ActivityList items={items} empty={filtered ? "No transactions match" : "No transactions yet"} />
        </div>
        {total > 0 && <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4 dark:border-slate-800">
            <p aria-live="polite" className="text-xs text-slate-500 dark:text-slate-400">Showing {first} to {first + items.length - 1} of {total}</p>
            <div className="flex flex-wrap items-center gap-2">
                <a href={`/api/statement${filterQuery({ kind, search })}`} download className={`${BUTTON} text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800`}>Export CSV</a>
                {pages > 1 && <nav aria-label="Pages" className="flex items-center gap-2">
                    {pageLink(page - 1, "Previous")}
                    <span className="text-xs tabular-nums text-slate-500 dark:text-slate-400">{page} / {pages}</span>
                    {pageLink(page + 1, "Next")}
                </nav>}
            </div>
        </div>}
    </Card>
}
