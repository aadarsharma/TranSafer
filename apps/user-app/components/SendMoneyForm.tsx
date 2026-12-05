"use client"
import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@repo/ui/button";
import { Card } from "@repo/ui/card";
import { TextInput } from "@repo/ui/textinput";
import { lookupRecipient } from "../app/lib/actions/lookupRecipient";
import { p2pTransfer } from "../app/lib/actions/p2pTransfer";
import { formatINR, parseRupees } from "../app/lib/format";
import { AmountField } from "./AmountField";
import { PinField } from "./PinField";
import { Icon } from "./Icons";

export function SendMoneyForm({ balance, ownNumber, recipients, initialNumber, hasPin, demo }: {
    balance: number;
    ownNumber: string;
    recipients: { number: string; name: string }[];
    initialNumber: string;
    hasPin: boolean;
    demo: boolean;
}) {
    const router = useRouter();
    const [number, setNumber] = useState(initialNumber);
    const [amount, setAmount] = useState("");
    const [note, setNote] = useState("");
    const [recipientName, setRecipientName] = useState("");
    const [step, setStep] = useState<"form" | "confirm" | "done">("form");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const [requestId, setRequestId] = useState("");
    const [pin, setPin] = useState("");
    const paise = parseRupees(amount);

    const numberError = number.length === 10 && number === ownNumber ? "You cannot send money to yourself" : undefined;
    const amountError = paise && paise > balance ? "This is more than your available balance" : undefined;
    const ready = number.length === 10 && paise !== null && !numberError && !amountError;

    async function review(e: FormEvent) {
        e.preventDefault();
        if (!ready) return;
        setError("");
        setLoading(true);
        try {
            const recipient = await lookupRecipient(number);
            if (recipient.found) {
                setRecipientName(recipient.name ?? "");
                // One id per confirmation, reused if "Send now" has to be retried
                setRequestId(crypto.randomUUID());
                setStep("confirm");
            } else {
                setError("limited" in recipient ? "Too many lookups. Please wait a few minutes." : "No TranSafer account uses this number");
            }
        } catch {
            setError("Could not check this number. Please try again.");
        }
        setLoading(false);
    }

    async function send() {
        if (!paise) return;
        setLoading(true);
        try {
            const result = await p2pTransfer(number, paise, note, requestId, pin);
            setPin("");
            if (result.success) {
                setStep("done");
                router.refresh();
            } else {
                setError(result.message);
                // A mistyped PIN can be corrected without starting over
                if (!result.message.includes("PIN")) setStep("form");
            }
        } catch {
            // Staying on this step keeps the same id, so retrying cannot pay twice
            setError("We could not confirm the transfer. It is safe to press Send now again.");
        } finally {
            setLoading(false);
        }
    }

    function reset() {
        setNumber("");
        setAmount("");
        setNote("");
        setStep("form");
    }

    if (step === "done") {
        return <Card>
            <div role="status" className="flex flex-col items-center py-6 text-center">
                <span className="grid h-16 w-16 place-items-center rounded-full bg-emerald-50 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400"><Icon name="check" className="h-8 w-8" /></span>
                <p className="mt-4 text-3xl font-bold tabular-nums">{formatINR(paise ?? 0)}</p>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Sent to <span className="capitalize">{recipientName || number}</span></p>
                <Button onClick={reset} className="mt-6 w-full">Send another</Button>
            </div>
        </Card>
    }

    if (step === "confirm") {
        return <Card title="Confirm transfer">
            <dl className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
                <div className="flex justify-between py-3"><dt className="text-slate-500 dark:text-slate-400">To</dt><dd className="text-right"><span className="block font-medium capitalize">{recipientName || "TranSafer user"}</span><span className="text-slate-500 dark:text-slate-400">{number}</span></dd></div>
                <div className="flex justify-between py-3"><dt className="text-slate-500 dark:text-slate-400">Amount</dt><dd className="font-semibold tabular-nums">{formatINR(paise ?? 0)}</dd></div>
                {note.trim() && <div className="flex justify-between gap-4 py-3"><dt className="text-slate-500 dark:text-slate-400">Note</dt><dd className="break-all font-medium">{note.trim()}</dd></div>}
                <div className="flex justify-between py-3"><dt className="text-slate-500 dark:text-slate-400">Balance after</dt><dd className="font-medium tabular-nums">{formatINR(balance - (paise ?? 0))}</dd></div>
            </dl>
            <div className="mt-4">
                {hasPin ? <PinField value={pin} onChange={v => { setPin(v); setError(""); }} hint={demo ? "Demo PIN: 1234" : undefined} />
                    : <p className="rounded-xl bg-amber-50 dark:bg-amber-950 px-4 py-3 text-sm text-amber-800 dark:text-amber-200">You need a transaction PIN to send money. <Link href="/profile" className="font-semibold underline">Set it in your profile</Link>.</p>}
            </div>
            {error && <p role="alert" className="mt-4 rounded-xl bg-red-50 dark:bg-red-950 px-4 py-3 text-sm text-red-700 dark:text-red-300">{error}</p>}
            <div className="mt-5 grid grid-cols-2 gap-3">
                <Button variant="secondary" disabled={loading} onClick={() => { setError(""); setPin(""); setStep("form"); }}>Back</Button>
                <Button loading={loading} disabled={!hasPin || pin.length !== 4} onClick={send}>Send now</Button>
            </div>
        </Card>
    }

    return <Card title="Send to a phone number">
        <form onSubmit={review} className="space-y-5">
            {recipients.length > 0 && <div>
                <p className="mb-2 text-sm font-medium text-slate-700 dark:text-slate-200">Recent</p>
                <div className="flex gap-4 overflow-x-auto p-1">
                    {recipients.map(r => <button key={r.number} type="button" onClick={() => setNumber(r.number)} aria-pressed={number === r.number} className="flex w-16 shrink-0 flex-col items-center gap-1">
                        <span className={`grid h-12 w-12 place-items-center rounded-full font-semibold uppercase ${number === r.number ? "bg-brand-600 text-white" : "bg-brand-100 dark:bg-brand-900/70 text-brand-700 dark:text-brand-200"}`}>{r.name.charAt(0)}</span>
                        <span className="w-full truncate text-xs capitalize text-slate-600 dark:text-slate-300">{r.name}</span>
                    </button>)}
                </div>
            </div>}
            <TextInput label="Phone number" placeholder="10-digit number" inputMode="numeric" autoComplete="off" maxLength={10} value={number} error={numberError}
                onChange={v => { setNumber(v.replace(/\D/g, "")); setError(""); }} />
            <AmountField value={amount} error={amountError} hint={`Available: ${formatINR(balance)}`} onChange={v => { setAmount(v); setError(""); }} />
            <TextInput label="Note (optional)" placeholder="What is it for?" maxLength={60} value={note} onChange={setNote} />
            {error && <p role="alert" className="rounded-xl bg-red-50 dark:bg-red-950 px-4 py-3 text-sm text-red-700 dark:text-red-300">{error}</p>}
            <Button type="submit" disabled={!ready} loading={loading} className="w-full">Continue</Button>
        </form>
    </Card>
}
