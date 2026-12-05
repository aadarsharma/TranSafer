"use client"
import { FormEvent, useState } from "react";
import { signIn } from "next-auth/react";
import { Button } from "@repo/ui/button";
import { TextInput } from "@repo/ui/textinput";

export function SignInForm() {
    const [phone, setPhone] = useState("");
    const [password, setPassword] = useState("");
    const [show, setShow] = useState(false);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    async function submit(e: FormEvent) {
        e.preventDefault();
        if (phone.length !== 10 || !password) {
            setError("Enter a 10-digit phone number and a password");
            return;
        }
        setLoading(true);
        setError("");
        try {
            const result = await signIn("credentials", { phone, password, redirect: false });
            if (result?.ok && !result.error) {
                window.location.assign("/dashboard");
                return;
            }
            setError("Incorrect phone number or password");
        } catch {
            setError("Could not sign in. Please try again.");
        }
        setLoading(false);
    }

    return <form onSubmit={submit} className="space-y-4">
        <TextInput label="Phone number" placeholder="10-digit number" inputMode="numeric" autoComplete="username" maxLength={10} value={phone}
            onChange={v => setPhone(v.replace(/\D/g, ""))} />
        <div>
            <TextInput label="Password" type={show ? "text" : "password"} placeholder="Your password" autoComplete="current-password" value={password} onChange={setPassword} />
            <label className="mt-2 flex w-fit items-center gap-2 text-xs text-slate-600">
                <input type="checkbox" checked={show} onChange={e => setShow(e.target.checked)} className="accent-brand-600" />
                Show password
            </label>
        </div>
        {error && <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
        <Button type="submit" loading={loading} className="w-full">Continue</Button>
        <p className="text-center text-xs text-slate-500">New here? Signing in with an unused number creates your account.</p>
    </form>
}
