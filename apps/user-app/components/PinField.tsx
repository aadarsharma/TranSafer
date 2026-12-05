"use client"
import { TextInput } from "@repo/ui/textinput";

export function PinField({ value, onChange, label = "Transaction PIN", hint }: { value: string; onChange: (value: string) => void; label?: string; hint?: string }) {
    return <TextInput label={label} type="password" inputMode="numeric" autoComplete="off" maxLength={4} placeholder="4 digits" hint={hint} value={value}
        onChange={v => onChange(v.replace(/\D/g, ""))} />
}
