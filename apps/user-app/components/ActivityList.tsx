import type { Activity } from "../app/lib/types";
import { formatDate, formatINR, formatTime } from "../app/lib/format";
import { Icon, IconName } from "./Icons";

function describe(item: Activity): { title: string; icon: IconName; tone: string } {
    if (item.kind === "deposit") return { title: `Added from ${item.party}`, icon: "bank", tone: "bg-brand-50 dark:bg-brand-900/40 text-brand-700 dark:text-brand-200" };
    if (item.kind === "sent") return { title: `Sent to ${item.party}`, icon: "up", tone: "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300" };
    return { title: `Received from ${item.party}`, icon: "down", tone: "bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-400" };
}

export function ActivityList({ items, empty = "No transactions yet" }: { items: Activity[]; empty?: string }) {
    if (!items.length) {
        return <div className="flex flex-col items-center py-10 text-center text-slate-500 dark:text-slate-400">
            <span className="mb-3 grid h-12 w-12 place-items-center rounded-full bg-slate-100 dark:bg-slate-800"><Icon name="clock" /></span>
            <p className="text-sm">{empty}</p>
        </div>
    }
    return <ul className="divide-y divide-slate-100 dark:divide-slate-800">
        {items.map(item => {
            const { title, icon, tone } = describe(item);
            const settled = item.status === "Success";
            const incoming = item.kind !== "sent";
            return <li key={item.key} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
                <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-full ${tone}`}><Icon name={icon} /></span>
                <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{title}</p>
                    <p className="truncate text-xs text-slate-500 dark:text-slate-400">{formatDate(item.time)}, {formatTime(item.time)}{item.note ? ` · ${item.note}` : ""}</p>
                </div>
                <div className="text-right">
                    <p className={`text-sm font-semibold tabular-nums ${!settled ? "text-slate-400 dark:text-slate-500" : incoming ? "text-emerald-600 dark:text-emerald-400" : "text-slate-900 dark:text-slate-100"} ${item.status === "Failure" ? "line-through" : ""}`}>
                        {incoming ? "+" : "−"}{formatINR(item.amount)}
                    </p>
                    {!settled && <span className={`mt-0.5 inline-block rounded-full px-2 py-0.5 text-[11px] font-medium ${item.status === "Processing" ? "bg-amber-50 dark:bg-amber-950 text-amber-700 dark:text-amber-300" : "bg-red-50 dark:bg-red-950 text-red-700 dark:text-red-300"}`}>
                        {item.status === "Processing" ? "Processing" : "Failed"}
                    </span>}
                </div>
            </li>
        })}
    </ul>
}
