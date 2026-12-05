"use client"
import { InputHTMLAttributes, useId } from "react"

interface TextInputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "onChange" | "prefix"> {
    label: string;
    onChange: (value: string) => void;
    prefix?: string;
    hint?: string;
    error?: string;
}

export const TextInput = ({ label, onChange, prefix, hint, error, type = "text", ...props }: TextInputProps) => {
    const id = useId();
    const note = error || hint;
    return <div>
        <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200">{label}</label>
        <div className={`flex items-center rounded-xl border bg-white dark:bg-slate-900 transition focus-within:ring-4 ${error ? "border-red-400 focus-within:ring-red-100 dark:focus-within:ring-red-950" : "border-slate-200 dark:border-slate-700 focus-within:border-brand-500 focus-within:ring-brand-100 dark:focus-within:ring-brand-900"}`}>
            {prefix && <span className="pl-4 text-slate-400 dark:text-slate-500">{prefix}</span>}
            <input
                id={id}
                type={type}
                onChange={(e) => onChange(e.target.value)}
                aria-invalid={Boolean(error)}
                aria-describedby={note ? `${id}-note` : undefined}
                className="w-full rounded-xl bg-transparent px-4 py-3 text-base text-slate-900 dark:text-slate-100 outline-none placeholder:text-slate-400 dark:placeholder:text-slate-500"
                {...props}
            />
        </div>
        {note && <p id={`${id}-note`} className={`mt-1.5 text-xs ${error ? "text-red-600 dark:text-red-400" : "text-slate-500 dark:text-slate-400"}`}>{note}</p>}
    </div>
}
