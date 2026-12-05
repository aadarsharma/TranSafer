import prisma from "@repo/db/client";
import { expireDeposits } from "@repo/db/expire";
import { requireUser } from "./session";
import { demoMode } from "./simulator";
import type { Activity } from "./types";

export { requireUser };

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
    await expireDeposits(prisma, id);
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

export async function getMoneyRequests() {
    const { id } = await requireUser();
    const person = { select: { name: true, number: true } };
    const requests = await prisma.moneyRequest.findMany({
        where: { OR: [{ requesterId: id }, { payerId: id }] },
        orderBy: { createdAt: "desc" },
        take: 50,
        include: { requester: person, payer: person }
    });
    return requests.map(r => {
        const incoming = r.payerId === id;
        const other = incoming ? r.requester : r.payer;
        return { id: r.id, incoming, amount: r.amount, note: r.note, status: r.status, time: r.createdAt, party: other.name || other.number, number: other.number }
    });
}

// The demo PIN is shown to demo accounts only; real sign-ups cannot have numbers starting with 2
export const DEMO_PIN = "1234";

export async function getPinStatus() {
    const { id, name, number } = await requireUser();
    const record = await prisma.user.findUniqueOrThrow({ where: { id }, select: { pinHash: true } });
    return { hasPin: Boolean(record.pinHash), demo: demoMode() && name === "Demo User" && number.startsWith("2") };
}
