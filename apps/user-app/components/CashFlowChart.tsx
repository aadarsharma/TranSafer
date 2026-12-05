"use client"
import { useState } from "react";
import { Card } from "@repo/ui/card";
import { formatINR } from "../app/lib/format";

const SERIES = [
    { key: "moneyIn", label: "Money in", color: "var(--series-in)" },
    { key: "moneyOut", label: "Money out", color: "var(--series-out)" },
] as const;

const compact = (paise: number) => "₹" + new Intl.NumberFormat("en-IN", { notation: "compact", maximumFractionDigits: 1 }).format(paise / 100);

// Rounds the axis top up to 1, 2, 4, 5 or 10 times a power of ten
function niceMax(value: number) {
    if (value <= 0) return 100000;
    const power = 10 ** Math.floor(Math.log10(value));
    return [1, 2, 4, 5, 10].find(step => step * power >= value)! * power;
}

export function CashFlowChart({ data }: { data: { label: string; year: number; moneyIn: number; moneyOut: number }[] }) {
    const [active, setActive] = useState<number | null>(null);
    const [table, setTable] = useState(false);
    const max = niceMax(Math.max(...data.flatMap(d => [d.moneyIn, d.moneyOut])));

    return <Card title="Cash flow, last 6 months" action={<button type="button" onClick={() => setTable(!table)} className="text-sm font-medium text-brand-600 dark:text-brand-300 hover:underline">{table ? "Show chart" : "Show table"}</button>}>
        {table ? <table className="w-full text-sm tabular-nums">
            <thead><tr className="text-left text-xs text-slate-500 dark:text-slate-400">
                <th className="py-2 font-medium">Month</th>
                {SERIES.map(s => <th key={s.key} className="py-2 text-right font-medium">{s.label}</th>)}
            </tr></thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {data.map(d => <tr key={d.label + d.year}>
                    <th scope="row" className="py-2 text-left font-medium">{d.label} {d.year}</th>
                    {SERIES.map(s => <td key={s.key} className="py-2 text-right">{formatINR(d[s.key])}</td>)}
                </tr>)}
            </tbody>
        </table> : <>
            <div className="mb-4 flex gap-4 text-xs text-slate-600 dark:text-slate-300">
                {SERIES.map(s => <span key={s.key} className="flex items-center gap-1.5">
                    <span aria-hidden="true" className="h-2.5 w-2.5 rounded-sm" style={{ background: s.color }} />{s.label}
                </span>)}
            </div>
            <div className="flex gap-2">
                <div aria-hidden="true" className="flex h-48 w-12 flex-col justify-between text-right text-[11px] tabular-nums text-slate-400 dark:text-slate-500">
                    <span className="-translate-y-1.5">{compact(max)}</span>
                    <span>{compact(max / 2)}</span>
                    <span className="translate-y-1.5">₹0</span>
                </div>
                <div className="relative flex-1">
                    <div aria-hidden="true" className="absolute inset-x-0 top-0 flex h-48 flex-col justify-between">
                        <span className="border-t border-slate-100 dark:border-slate-800" /><span className="border-t border-slate-100 dark:border-slate-800" /><span className="border-t border-slate-300 dark:border-slate-600" />
                    </div>
                    <div className="relative flex">
                        {data.map((d, i) => <div key={d.label + d.year} tabIndex={0}
                            aria-label={`${d.label} ${d.year}: money in ${formatINR(d.moneyIn)}, money out ${formatINR(d.moneyOut)}`}
                            onMouseEnter={() => setActive(i)} onMouseLeave={() => setActive(null)} onFocus={() => setActive(i)} onBlur={() => setActive(null)}
                            className={`relative flex-1 rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-brand-300 ${active === i ? "bg-slate-100/70 dark:bg-slate-800/70" : ""}`}>
                            <div className="flex h-48 items-end justify-center gap-0.5 px-1">
                                {SERIES.map(s => <div key={s.key} className="w-full max-w-[18px] rounded-t" style={{ background: s.color, height: `${(d[s.key] / max) * 100}%` }} />)}
                            </div>
                            <p className="mt-2 text-center text-xs text-slate-500 dark:text-slate-400">{d.label}</p>
                            {active === i && <div role="tooltip" className={`pointer-events-none absolute top-0 z-10 w-max rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs shadow-lg ${i < data.length / 2 ? "left-0" : "right-0"}`}>
                                <p className="mb-1 font-semibold">{d.label} {d.year}</p>
                                {SERIES.map(s => <p key={s.key} className="flex items-center gap-1.5 tabular-nums text-slate-600 dark:text-slate-300">
                                    <span className="h-2 w-2 rounded-sm" style={{ background: s.color }} />{s.label}
                                    <span className="ml-auto pl-3 font-medium text-slate-900 dark:text-slate-100">{formatINR(d[s.key])}</span>
                                </p>)}
                            </div>}
                        </div>)}
                    </div>
                </div>
            </div>
        </>}
    </Card>
}
