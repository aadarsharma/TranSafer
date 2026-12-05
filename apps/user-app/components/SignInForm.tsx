"use client"
import { FormEvent, useState } from "react";
import Link from "next/link";
import { signIn } from "next-auth/react";
import { Button } from "@repo/ui/button";
import { TextInput } from "@repo/ui/textinput";
import { createDemoAccount } from "../app/lib/actions/demo";
import { signUp } from "../app/lib/actions/signUp";

export function SignInForm({ mode, next = "/dashboard", demo = false }: { mode: "signin" | "signup"; next?: string; demo?: boolean }) {
    const [name, setName] = useState("");
    const [phone, setPhone] = useState("");
    const [password, setPassword] = useState("");
    const [show, setShow] = useState(false);
    const [error, setError] = useState("");
    const [busy, setBusy] = useState<"form" | "demo" | null>(null);
    const creating = mode === "signup";

    async function enter(number: string, secret: string) {
        const result = await signIn("credentials", { phone: number, password: secret, redirect: false });
        if (result?.ok && !result.error) {
            window.location.assign(next);
            return true;
        }
        setError(result?.error === "RateLimited" ? "Too many attempts. Please wait a few minutes." : "Incorrect phone number or password");
        return false;
    }

    async function run(kind: "form" | "demo", task: () => Promise<boolean>) {
        setBusy(kind);
        setError("");
        try {
            // Stay busy while the browser navigates away
            if (await task()) return;
        } catch {
            setError("Something went wrong. Please try again.");
        }
        setBusy(null);
    }

    function submit(e: FormEvent) {
        e.preventDefault();
        if (phone.length !== 10 || !password) {
            setError("Enter a 10-digit phone number and a password");
            return;
        }
        run("form", async () => {
            if (creating) {
                const result = await signUp(name, phone, password);
                if (!result.success) {
                    setError(result.message);
                    return false;
                }
            }
            return enter(phone, password);
        });
    }

    const startDemo = () => run("demo", async () => {
        const account = await createDemoAccount();
        if (!account.success) {
            setError(account.message);
            return false;
        }
        return enter(account.number, account.password);
    });

    return <div className="space-y-4">
        {demo && <>
            <Button variant="secondary" className="w-full" loading={busy === "demo"} disabled={busy !== null} onClick={startDemo}>Try the demo, no sign-up</Button>
            <div className="flex items-center gap-3 text-xs text-slate-400 dark:text-slate-500"><span className="h-px flex-1 bg-slate-200 dark:bg-slate-700" />or<span className="h-px flex-1 bg-slate-200 dark:bg-slate-700" /></div>
        </>}
        <form onSubmit={submit} className="space-y-4">
            {creating && <TextInput label="Name" placeholder="Your name" autoComplete="name" maxLength={40} value={name} onChange={setName} />}
            <TextInput label="Phone number" placeholder="10-digit number" inputMode="numeric" autoComplete="username" maxLength={10} value={phone}
                onChange={v => setPhone(v.replace(/\D/g, ""))} />
            <div>
                <TextInput label="Password" type={show ? "text" : "password"} placeholder={creating ? "At least 8 characters" : "Your password"} autoComplete={creating ? "new-password" : "current-password"} value={password} onChange={setPassword} />
                <label className="mt-2 flex w-fit items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
                    <input type="checkbox" checked={show} onChange={e => setShow(e.target.checked)} className="accent-brand-600" />
                    Show password
                </label>
            </div>
            {error && <p role="alert" className="rounded-xl bg-red-50 dark:bg-red-950 px-4 py-3 text-sm text-red-700 dark:text-red-300">{error}</p>}
            <Button type="submit" loading={busy === "form"} disabled={busy !== null} className="w-full">{creating ? "Create account" : "Sign in"}</Button>
        </form>
        <p className="text-center text-sm text-slate-500 dark:text-slate-400">
            {creating ? "Already have an account? " : "New here? "}
            <Link href={creating ? "/signin" : "/signup"} className="font-medium text-brand-600 dark:text-brand-300 hover:underline">{creating ? "Sign in" : "Create an account"}</Link>
        </p>
    </div>
}
