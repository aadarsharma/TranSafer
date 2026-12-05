"use client"
import { useState } from "react";
import { Button } from "@repo/ui/button";
import { Card } from "@repo/ui/card";
import { downloadCsv } from "../app/lib/csv";
import type { Activity } from "../app/lib/types";
import { ActivityList } from "./ActivityList";
import { Icon } from "./Icons";

const FILTERS = [
    { value: "all", label: "All" },
    { value: "deposit", label: "Deposits" },
    { value: "sent", label: "Sent" },
    { value: "received", label: "Received" },
] as const;

export function TransactionExplorer({ items }: { items: Activity[] }) {
    const [filter, setFilter] = useState<typeof FILTERS[number]["value"]>("all");
    const [query, setQuery] = useState("");
    const [limit, setLimit] = useState(20);
    const needle = query.trim().toLowerCase();
    const visible = items.filter(item =>
        (filter === "all" || item.kind === filter) &&
        (!needle || [item.party, item.number, item.note].some(text => text?.toLowerCase().includes(needle)))
    );

    return <Card>
        <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div role="group" aria-label="Filter by type" className="flex gap-1 overflow-x-auto rounded-xl bg-slate-100 dark:bg-slate-800 p-1">
                {FILTERS.map(f => <button key={f.value} type="button" aria-pressed={filter === f.value} onClick={() => setFilter(f.value)}
                    className={`flex-1 whitespace-nowrap rounded-lg px-3 py-1.5 text-sm font-medium transition ${filter === f.value ? "bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm" : "text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100"}`}>
                    {f.label}
                </button>)}
            </div>
            <label className="flex items-center gap-2 rounded-xl border border-slate-200 dark:border-slate-700 px-3 focus-within:border-brand-500 focus-within:ring-4 focus-within:ring-brand-100 dark:focus-within:ring-brand-900">
                <Icon name="search" className="h-4 w-4 text-slate-400 dark:text-slate-500" />
                <span className="sr-only">Search transactions</span>
                <input type="search" value={query} onChange={e => setQuery(e.target.value)} placeholder="Search name, number or bank" className="w-full bg-transparent py-2 text-sm outline-none sm:w-60" />
            </label>
        </div>
        <ActivityList items={visible.slice(0, limit)} empty={items.length ? "No transactions match" : "No transactions yet"} />
        {visible.length > 0 && <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 dark:border-slate-800 pt-4">
            <p className="text-xs text-slate-500 dark:text-slate-400">Showing {Math.min(limit, visible.length)} of {visible.length}</p>
            <div className="flex gap-2">
                {visible.length > limit && <Button variant="secondary" className="!py-2" onClick={() => setLimit(limit + 20)}>Show more</Button>}
                <Button variant="ghost" className="!py-2" onClick={() => downloadCsv(visible)}>Export CSV</Button>
            </div>
        </div>}
    </Card>
}
