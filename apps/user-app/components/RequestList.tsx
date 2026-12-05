"use client"
import { useState } from "react";
import { Button } from "@repo/ui/button";
import { Card } from "@repo/ui/card";
import { respondToRequest } from "../app/lib/actions/requests";
import { formatDate, formatINR } from "../app/lib/format";

interface Request {
    id: number; incoming: boolean; amount: number; note: string | null;
    status: "Pending" | "Paid" | "Declined" | "Cancelled"; time: Date; party: string; number: string;
}

export function RequestList({ title, requests, empty }: { title: string; requests: Request[]; empty: string }) {
    const [busy, setBusy] = useState<number | null>(null);
    const [confirming, setConfirming] = useState<number | null>(null);
    const [error, setError] = useState("");

    async function respond(id: number, action: "pay" | "decline" | "cancel") {
        setBusy(id);
        setError("");
        try {
            const result = await respondToRequest(id, action);
            if (!result.success) setError(result.message);
        } catch {
            setError("Something went wrong. Refresh to check the request.");
        }
        setBusy(null);
        setConfirming(null);
    }

    return <Card title={title}>
        {error && <p role="alert" className="mb-3 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
        {!requests.length && <p className="py-4 text-sm text-slate-500">{empty}</p>}
        <ul className="divide-y divide-slate-100">
            {requests.map(r => <li key={r.id} className="py-3 first:pt-0">
                <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                        <p className="truncate text-sm font-medium capitalize">{r.party}</p>
                        <p className="truncate text-xs text-slate-500">{r.number} · {formatDate(r.time)}{r.note ? ` · ${r.note}` : ""}</p>
                    </div>
                    <div className="text-right">
                        <p className="text-sm font-semibold tabular-nums">{formatINR(r.amount)}</p>
                        <p className="text-xs text-slate-500">{r.status}</p>
                    </div>
                </div>
                {r.status === "Pending" && <div className="mt-2 flex justify-end gap-2">
                    {r.incoming ? <>
                        <Button variant="secondary" className="!py-2" disabled={busy !== null} onClick={() => respond(r.id, "decline")}>Decline</Button>
                        {confirming === r.id
                            ? <Button className="!py-2" loading={busy === r.id} onClick={() => respond(r.id, "pay")}>Confirm {formatINR(r.amount)}</Button>
                            : <Button className="!py-2" disabled={busy !== null} onClick={() => setConfirming(r.id)}>Pay</Button>}
                    </> : <Button variant="ghost" className="!py-2" disabled={busy !== null} onClick={() => respond(r.id, "cancel")}>Cancel request</Button>}
                </div>}
            </li>)}
        </ul>
    </Card>
}
