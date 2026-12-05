import prisma from "@repo/db/client";
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { cache } from "react";
import { authOptions } from "./auth";
import type { Activity } from "./types";

export const requireUser = cache(async () => {
    const session = await getServerSession(authOptions);
    const id = Number(session?.user?.id);
    // Read from the database so profile edits show up without signing in again
    const user = id ? await prisma.user.findUnique({ where: { id }, select: { id: true, name: true, number: true } }) : null;
    if (!user) {
        redirect("/signin");
    }
    return user;
});

export async function getBalance() {
    const { id } = await requireUser();
    const balance = await prisma.balance.findUnique({
        where: { userId: id }
    });
    return {
        amount: balance?.amount ?? 0,
        locked: balance?.locked ?? 0
    }
}

export async function getDeposits(): Promise<Activity[]> {
    const { id } = await requireUser();
    const txns = await prisma.onRampTransaction.findMany({
        where: { userId: id },
        orderBy: { startTime: "desc" }
    });
    return txns.map(t => ({
        key: `deposit-${t.id}`,
        id: t.id,
        kind: "deposit",
        time: t.startTime,
        amount: t.amount,
        party: t.provider,
        status: t.status
    }))
}

export async function getTransfers(): Promise<Activity[]> {
    const { id } = await requireUser();
    const transfers = await prisma.p2pTransfer.findMany({
        where: { OR: [{ fromUserId: id }, { toUserId: id }] },
        orderBy: { timestamp: "desc" },
        include: {
            fromUser: { select: { number: true, name: true } },
            toUser: { select: { number: true, name: true } }
        }
    });
    return transfers.map(t => {
        const sent = t.fromUserId === id;
        const other = sent ? t.toUser : t.fromUser;
        return {
            key: `transfer-${t.id}`,
            id: t.id,
            note: t.note ?? undefined,
            kind: sent ? "sent" : "received",
            time: t.timestamp,
            amount: t.amount,
            party: other.name ? other.name.charAt(0).toUpperCase() + other.name.slice(1) : other.number,
            number: other.number,
            status: "Success"
        }
    })
}

export async function getActivity() {
    const [deposits, transfers] = await Promise.all([getDeposits(), getTransfers()]);
    return [...deposits, ...transfers].sort((a, b) => b.time.getTime() - a.time.getTime());
}

export function getRecentRecipients(activity: Activity[], limit = 5) {
    const seen = new Map<string, string>();
    for (const item of activity) {
        if (item.kind === "sent" && item.number && !seen.has(item.number)) {
            seen.set(item.number, item.party);
        }
    }
    return Array.from(seen, ([number, name]) => ({ number, name })).slice(0, limit);
}

const monthKey = (date: Date) => new Intl.DateTimeFormat("en-CA", { year: "numeric", month: "2-digit", timeZone: "Asia/Kolkata" }).format(date);

export function getMonthlyFlow(activity: Activity[], months = 6) {
    const [year = 0, month = 1] = monthKey(new Date()).split("-").map(Number);
    return Array.from({ length: months }, (_, i) => {
        const date = new Date(Date.UTC(year, month - 1 - (months - 1 - i), 15));
        const settled = activity.filter(a => a.status === "Success" && monthKey(a.time) === monthKey(date));
        const sum = (sent: boolean) => settled.filter(a => (a.kind === "sent") === sent).reduce((t, a) => t + a.amount, 0);
        return {
            label: new Intl.DateTimeFormat("en-IN", { month: "short", timeZone: "UTC" }).format(date),
            year: date.getUTCFullYear(),
            moneyIn: sum(false),
            moneyOut: sum(true)
        }
    });
}
