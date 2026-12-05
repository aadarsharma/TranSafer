import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthShell } from "../../components/AuthShell";
import { SignInForm } from "../../components/SignInForm";
import { safeNext } from "../lib/phone";
import { currentUser } from "../lib/session";
import { demoMode } from "../lib/simulator";

export const metadata: Metadata = { title: "Create account" };

export default async function SignUpPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
    const next = safeNext((await searchParams).next);
    if (await currentUser()) {
        redirect(next);
    }

    return <AuthShell title="Create your account" subtitle="It takes less than a minute.">
        <SignInForm mode="signup" next={next} demo={demoMode()} />
    </AuthShell>
}
