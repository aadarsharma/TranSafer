import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthShell } from "../../components/AuthShell";
import { SignInForm } from "../../components/SignInForm";
import { safeNext } from "../lib/phone";
import { currentUser } from "../lib/session";
import { demoMode } from "../lib/simulator";

export const metadata: Metadata = { title: "Sign in" };

export default async function SignInPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
    const next = safeNext((await searchParams).next);
    if (await currentUser()) {
        redirect(next);
    }

    return <AuthShell title="Welcome back" subtitle="Sign in to your wallet.">
        <SignInForm mode="signin" next={next} demo={demoMode()} />
    </AuthShell>
}
