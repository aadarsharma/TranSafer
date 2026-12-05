"use client"
import { FormEvent, useState } from "react";
import { Button } from "@repo/ui/button";
import { Card } from "@repo/ui/card";
import { createOnRampTransactions } from "../app/lib/actions/createOnRamptxn";
import { SUPPORTED_BANKS } from "../app/lib/banks";
import { formatINR, parseRupees } from "../app/lib/format";
import { AmountField } from "./AmountField";
import { Icon } from "./Icons";

export function AddMoneyForm({ simulated = false }: { simulated?: boolean }) {
    const [amount, setAmount] = useState("");
    const [provider, setProvider] = useState(SUPPORTED_BANKS[0]?.name ?? "");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const paise = parseRupees(amount);

    async function submit(e: FormEvent) {
        e.preventDefault();
        if (!paise) {
            setError("Enter an amount greater than zero");
            return;
        }
        setLoading(true);
        try {
            const result = await createOnRampTransactions(paise, provider);
            if (!result.success) {
                setError(result.message);
                setLoading(false);
                return;
            }
            // With the simulator the deposit is approved on this page, so there is no bank to visit
            if (simulated) {
                setAmount("");
                setLoading(false);
                return;
            }
            window.location.href = SUPPORTED_BANKS.find(b => b.name === provider)?.redirectUrl ?? "/transfer";
        } catch {
            setError("Something went wrong. Please try again.");
            setLoading(false);
        }
    }

    return <Card title="Add money to wallet">
        <form onSubmit={submit} className="space-y-5">
            <AmountField value={amount} error={error} onChange={v => { setAmount(v); setError(""); }} />
            <fieldset>
                <legend className="mb-1.5 text-sm font-medium text-slate-700 dark:text-slate-200">Bank</legend>
                <div className="grid gap-2 sm:grid-cols-2">
                    {SUPPORTED_BANKS.map(bank => <label key={bank.name}
                        className={`flex cursor-pointer items-center gap-3 rounded-xl border p-3 transition focus-within:ring-4 focus-within:ring-brand-100 dark:focus-within:ring-brand-900 ${provider === bank.name ? "border-brand-600 bg-brand-50 dark:bg-brand-900/40" : "border-slate-200 dark:border-slate-700 hover:border-brand-300"}`}>
                        <input type="radio" name="bank" value={bank.name} checked={provider === bank.name} onChange={() => setProvider(bank.name)} className="sr-only" />
                        <Icon name="bank" className="h-5 w-5 text-brand-600 dark:text-brand-300" />
                        <span className="flex-1 text-sm font-medium">{bank.name}</span>
                        {provider === bank.name && <Icon name="check" className="h-4 w-4 text-brand-600 dark:text-brand-300" />}
                    </label>)}
                </div>
            </fieldset>
            <Button type="submit" loading={loading} className="w-full">
                {paise ? `Add ${formatINR(paise)}` : "Add money"}
            </Button>
            <p className="text-center text-xs text-slate-500 dark:text-slate-400">{simulated ? "No bank is contacted. Approve the pending deposit on this page." : "You will be taken to your bank's website. The deposit stays in processing until the bank confirms it."}</p>
        </form>
    </Card>
}
