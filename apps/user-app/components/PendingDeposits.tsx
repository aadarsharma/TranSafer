"use client"
import { useState } from "react";
import { Button } from "@repo/ui/button";
import { Card } from "@repo/ui/card";
import { simulateBank } from "../app/lib/actions/simulateBank";
import { formatDate, formatINR, formatTime } from "../app/lib/format";

export function PendingDeposits({ deposits }: { deposits: { id: number; amount: number; bank: string; time: Date }[] }) {
    const [busy, setBusy] = useState<number | null>(null);
    const [error, setError] = useState("");
    if (!deposits.length) return null;

    async function settle(id: number, outcome: "Success" | "Failure") {
        setBusy(id);
        setError("");
        try {
            const result = await simulateBank(id, outcome);
            if (!result.success) setError(result.message);
        } catch {
            setError("Something went wrong. Refresh and try again.");
        }
        setBusy(null);
    }

    return <Card title="Waiting for the bank" className="!border-amber-300 dark:!border-amber-800 !bg-amber-50 dark:!bg-amber-950/40">
        <p className="-mt-2 mb-3 text-xs text-amber-800 dark:text-amber-200">Bank simulator with play money: approve or decline as if you were the bank.</p>
        <ul className="divide-y divide-amber-200/60 dark:divide-amber-900">
            {deposits.map(d => <li key={d.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <div>
                    <p className="text-sm font-semibold tabular-nums">{formatINR(d.amount)} from {d.bank}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{formatDate(d.time)}, {formatTime(d.time)}</p>
                </div>
                <div className="flex gap-2">
                    <Button variant="secondary" className="!py-2" disabled={busy !== null} onClick={() => settle(d.id, "Failure")}>Decline</Button>
                    <Button className="!py-2" loading={busy === d.id} disabled={busy !== null} onClick={() => settle(d.id, "Success")}>Approve</Button>
                </div>
            </li>)}
        </ul>
        {error && <p role="alert" className="mt-2 text-sm text-red-700 dark:text-red-300">{error}</p>}
    </Card>
}
