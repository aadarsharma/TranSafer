"use client"
import { useState } from "react";
import Link from "next/link";
import { Button } from "@repo/ui/button";
import { Card } from "@repo/ui/card";
import { respondToRequest } from "../app/lib/actions/requests";
import { formatDate, formatINR } from "../app/lib/format";
import { PinField } from "./PinField";

interface Request {
    id: number; incoming: boolean; amount: number; note: string | null;
    status: "Pending" | "Paid" | "Declined" | "Cancelled"; time: Date; party: string; number: string;
}

export function RequestList({ title, requests, empty, pinStatus }: { title: string; requests: Request[]; empty: string; pinStatus?: { hasPin: boolean; demo: boolean } }) {
    const [pin, setPin] = useState("");
    const [busy, setBusy] = useState<number | null>(null);
    const [confirming, setConfirming] = useState<number | null>(null);
    const [error, setError] = useState("");

    async function respond(id: number, action: "pay" | "decline" | "cancel") {
        setBusy(id);
        setError("");
        try {
            const result = await respondToRequest(id, action, pin);
            setPin("");
            if (!result.success) {
                setError(result.message);
                // Keep the PIN box open after a typo
                if (result.message.includes("PIN")) { setBusy(null); return; }
            }
        } catch {
            setError("Something went wrong. Refresh to check the request.");
        }
        setBusy(null);
        setConfirming(null);
    }

    return <Card title={title}>
        {error && <p role="alert" className="mb-3 rounded-xl bg-red-50 dark:bg-red-950 px-4 py-3 text-sm text-red-700 dark:text-red-300">{error}</p>}
        {!requests.length && <p className="py-4 text-sm text-slate-500 dark:text-slate-400">{empty}</p>}
        <ul className="divide-y divide-slate-100 dark:divide-slate-800">
            {requests.map(r => <li key={r.id} className="py-3 first:pt-0">
                <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                        <p className="truncate text-sm font-medium capitalize">{r.party}</p>
                        <p className="truncate text-xs text-slate-500 dark:text-slate-400">{r.number} · {formatDate(r.time)}{r.note ? ` · ${r.note}` : ""}</p>
                    </div>
                    <div className="text-right">
                        <p className="text-sm font-semibold tabular-nums">{formatINR(r.amount)}</p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">{r.status}</p>
                    </div>
                </div>
                {r.status === "Pending" && confirming !== r.id && <div className="mt-2 flex justify-end gap-2">
                    {r.incoming ? <>
                        <Button variant="secondary" className="!py-2" disabled={busy !== null} onClick={() => respond(r.id, "decline")}>Decline</Button>
                        <Button className="!py-2" disabled={busy !== null} onClick={() => { setConfirming(r.id); setPin(""); setError(""); }}>Pay</Button>
                    </> : <Button variant="ghost" className="!py-2" disabled={busy !== null} onClick={() => respond(r.id, "cancel")}>Cancel request</Button>}
                </div>}
                {r.status === "Pending" && confirming === r.id && <form className="mt-3 space-y-3" onSubmit={e => { e.preventDefault(); if (pin.length === 4) respond(r.id, "pay"); }}>
                    {pinStatus?.hasPin ? <PinField value={pin} onChange={v => { setPin(v); setError(""); }} hint={pinStatus.demo ? "Demo PIN: 1234" : undefined} />
                        : <p className="rounded-xl bg-amber-50 dark:bg-amber-950 px-4 py-3 text-sm text-amber-800 dark:text-amber-200">You need a transaction PIN to pay. <Link href="/profile" className="font-semibold underline">Set it in your profile</Link>.</p>}
                    <div className="flex justify-end gap-2">
                        <Button variant="secondary" className="!py-2" disabled={busy !== null} onClick={() => { setConfirming(null); setError(""); }}>Back</Button>
                        <Button type="submit" className="!py-2" loading={busy === r.id} disabled={!pinStatus?.hasPin || pin.length !== 4}>Confirm {formatINR(r.amount)}</Button>
                    </div>
                </form>}
            </li>)}
        </ul>
    </Card>
}
