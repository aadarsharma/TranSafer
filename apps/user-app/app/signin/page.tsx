import type { Metadata } from "next";
import Image from "next/image";
import prisma from "@repo/db/client";
import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "../lib/auth";
import { demoMode } from "../lib/simulator";
import { Logo } from "../../components/Logo";
import { SignInForm } from "../../components/SignInForm";
import friends from "../../public/home-pay-friends-right.webp";

export const metadata: Metadata = { title: "Sign in" };

export default async function SignInPage() {
    const session = await getServerSession(authOptions);
    const id = Number(session?.user?.id);
    if (id && await prisma.user.findUnique({ where: { id }, select: { id: true } })) {
        redirect("/dashboard");
    }

    return <main className="grid min-h-screen lg:grid-cols-2">
        <div className="hidden flex-col justify-between bg-gradient-to-br from-brand-600 to-brand-900 p-12 text-white lg:flex">
            <Logo light />
            <Image src={friends} alt="Friends paying each other" priority className="mx-auto h-auto max-h-[55vh] w-auto rounded-3xl shadow-2xl" />
            <div>
                <p className="text-3xl font-bold tracking-tight">Pay friends in seconds.</p>
                <p className="mt-2 text-brand-100">Add money from your bank and send it with just a phone number.</p>
            </div>
        </div>
        <div className="flex flex-col items-center justify-center px-6 py-12">
            <div className="w-full max-w-sm">
                <div className="mb-10 lg:hidden"><Logo /></div>
                <h1 className="text-3xl font-bold tracking-tight">Welcome</h1>
                <p className="mb-8 mt-2 text-sm text-slate-500">Sign in to your wallet.</p>
                <SignInForm />
                {demoMode() && <p className="mt-6 rounded-xl bg-amber-50 px-4 py-3 text-xs text-amber-800">This is a demo with play money. Do not enter real personal or banking details, or a password you use elsewhere.</p>}
            </div>
        </div>
    </main>
}
