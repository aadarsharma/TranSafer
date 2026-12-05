"use client"
import { FormEvent, useState } from "react";
import { Button } from "@repo/ui/button";
import { Card } from "@repo/ui/card";
import { TextInput } from "@repo/ui/textinput";
import { createRequest } from "../app/lib/actions/requests";
import { parseRupees } from "../app/lib/format";
import { AmountField } from "./AmountField";

export function RequestForm() {
    const [number, setNumber] = useState("");
    const [amount, setAmount] = useState("");
    const [note, setNote] = useState("");
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState<{ success: boolean; message: string } | null>(null);
    const paise = parseRupees(amount);

    async function submit(e: FormEvent) {
        e.preventDefault();
        if (!paise || number.length !== 10) return;
        setLoading(true);
        try {
            const response = await createRequest(number, paise, note);
            setResult(response);
            if (response.success) {
                setNumber(""); setAmount(""); setNote("");
            }
        } catch {
            setResult({ success: false, message: "Could not send the request. Check the list before retrying." });
        }
        setLoading(false);
    }

    return <Card title="Request money">
        <form onSubmit={submit} className="space-y-5">
            <TextInput label="From phone number" placeholder="10-digit number" inputMode="numeric" autoComplete="off" maxLength={10} value={number}
                onChange={v => { setNumber(v.replace(/\D/g, "")); setResult(null); }} />
            <AmountField value={amount} onChange={v => { setAmount(v); setResult(null); }} />
            <TextInput label="Note (optional)" placeholder="What is it for?" maxLength={60} value={note} onChange={setNote} />
            {result && <p role="status" className={`text-sm ${result.success ? "text-emerald-700 dark:text-emerald-400" : "text-red-700 dark:text-red-300"}`}>{result.message}</p>}
            <Button type="submit" className="w-full" loading={loading} disabled={!paise || number.length !== 10}>Send request</Button>
        </form>
    </Card>
}
