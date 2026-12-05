"use client"
import { TextInput } from "@repo/ui/textinput";
import { cleanAmountInput, formatINR } from "../app/lib/format";

const QUICK_AMOUNTS = [100, 500, 1000, 5000];

export function AmountField({ value, onChange, error, hint }: { value: string; onChange: (value: string) => void; error?: string; hint?: string }) {
    return <div>
        <TextInput label="Amount" prefix="₹" placeholder="0" inputMode="decimal" autoComplete="off" value={value} error={error} hint={hint}
            onChange={v => onChange(cleanAmountInput(v))} />
        <div className="mt-2 flex flex-wrap gap-2">
            {QUICK_AMOUNTS.map(amount => <button key={amount} type="button" onClick={() => onChange(String(amount))}
                className={`rounded-full border px-3 py-1.5 text-xs font-medium transition ${value === String(amount) ? "border-brand-600 bg-brand-50 dark:bg-brand-900/40 text-brand-700 dark:text-brand-200" : "border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-brand-300"}`}>
                {formatINR(amount * 100)}
            </button>)}
        </div>
    </div>
}
