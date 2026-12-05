"use client"
import { FormEvent, useState } from "react";
import { signOut } from "next-auth/react";
import { Button } from "@repo/ui/button";
import { Card } from "@repo/ui/card";
import { TextInput } from "@repo/ui/textinput";
import { changePassword, setPin, updateName } from "../app/lib/actions/profile";
import { PinField } from "./PinField";

function useSubmit(action: () => Promise<{ success: boolean; message: string }>, onSuccess?: () => void) {
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState<{ success: boolean; message: string } | null>(null);
    async function submit(e: FormEvent) {
        e.preventDefault();
        setLoading(true);
        try {
            const response = await action();
            setResult(response);
            if (response.success) onSuccess?.();
        } catch {
            setResult({ success: false, message: "Something went wrong. Please try again." });
        }
        setLoading(false);
    }
    return { loading, result, submit };
}

const Result = ({ result }: { result: { success: boolean; message: string } | null }) =>
    result && <p role="status" className={`text-sm ${result.success ? "text-emerald-700 dark:text-emerald-400" : "text-red-700 dark:text-red-300"}`}>{result.message}</p>;

export function NameForm({ initialName }: { initialName: string }) {
    const [name, setName] = useState(initialName);
    const { loading, result, submit } = useSubmit(() => updateName(name));
    return <Card title="Your details">
        <form onSubmit={submit} className="space-y-4">
            <TextInput label="Name" maxLength={40} autoComplete="name" value={name} onChange={setName} hint="Shown to people you send money to" />
            <Result result={result} />
            <Button type="submit" loading={loading} disabled={!name.trim()}>Save</Button>
        </form>
    </Card>
}

export function PasswordForm() {
    const [current, setCurrent] = useState("");
    const [next, setNext] = useState("");
    const { loading, result, submit } = useSubmit(() => changePassword(current, next), // Every session, including this one, ends when the password changes
        () => { signOut({ callbackUrl: "/signin" }); });
    return <Card title="Change password">
        <form onSubmit={submit} className="space-y-4">
            <TextInput label="Current password" type="password" autoComplete="current-password" value={current} onChange={setCurrent} />
            <TextInput label="New password" type="password" autoComplete="new-password" value={next} onChange={setNext} hint="At least 8 characters. You will be signed out everywhere." />
            <Result result={result} />
            <Button type="submit" loading={loading} disabled={!current || next.length < 8}>Change password</Button>
        </form>
    </Card>
}

export function PinForm({ hasPin }: { hasPin: boolean }) {
    const [password, setPassword] = useState("");
    const [pin, setValue] = useState("");
    const { loading, result, submit } = useSubmit(() => setPin(password, pin), () => { setPassword(""); setValue(""); });
    return <Card title={hasPin ? "Change transaction PIN" : "Set transaction PIN"}>
        <form onSubmit={submit} className="space-y-4">
            <TextInput label="Account password" type="password" autoComplete="current-password" value={password} onChange={setPassword} />
            <PinField label="New PIN" value={pin} onChange={setValue} hint="Asked every time money leaves your wallet" />
            <Result result={result} />
            <Button type="submit" loading={loading} disabled={!password || pin.length !== 4}>Save PIN</Button>
        </form>
    </Card>
}
