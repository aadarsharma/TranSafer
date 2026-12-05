import prisma from "@repo/db/client";
import { countActivity, findActivity, type ActivityFilter, type ActivityRow } from "@repo/db/activity";
import { expireDeposits } from "@repo/db/expire";
import { PAGE_SIZE } from "./filters";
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

const capitalise = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

const toActivity = (row: ActivityRow): Activity => ({
    key: `${row.kind}-${row.id}`,
    id: row.id,
    kind: row.kind,
    time: row.time,
    amount: row.amount,
    party: row.kind === "deposit" ? row.party : capitalise(row.party),
    number: row.number ?? undefined,
    note: row.note ?? undefined,
    status: row.status
});

async function activityOwner() {
    const { id } = await requireUser();
    await expireDeposits(prisma, id);
    return id;
}

export async function getActivity(filter: ActivityFilter = {}, take?: number) {
    const id = await activityOwner();
    return (await findActivity(prisma, id, filter, take)).map(toActivity);
}

export async function getActivityPage(filter: ActivityFilter, requested: number) {
    const id = await activityOwner();
    const total = await countActivity(prisma, id, filter);
    const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
    // A page past the end, for example from an old link, shows the last page
    const page = Math.min(requested, pages);
    const items = (await findActivity(prisma, id, filter, PAGE_SIZE, (page - 1) * PAGE_SIZE)).map(toActivity);
    return { items, total, page, pages };
}

export async function getDeposits(take: number): Promise<Activity[]> {
    return getActivity({ kind: "deposit" }, take);
}

export async function getPendingDeposits() {
    const id = await activityOwner();
    const pending = await prisma.onRampTransaction.findMany({ where: { userId: id, status: "Processing" }, orderBy: { startTime: "desc" }, take: 20 });
    return pending.map(d => ({ id: d.id, amount: d.amount, bank: d.provider, time: d.startTime }))
}

export async function getTransfers(take: number) {
    const id = await activityOwner();
    const transfers = await prisma.p2pTransfer.findMany({
        where: { OR: [{ fromUserId: id }, { toUserId: id }] },
        orderBy: { timestamp: "desc" },
        take,
        include: {
            fromUser: { select: { number: true, name: true } },
            toUser: { select: { number: true, name: true } }
        }
    });
    return transfers.map((t): Activity => {
        const sent = t.fromUserId === id;
        const other = sent ? t.toUser : t.fromUser;
        return {
            key: `transfer-${t.id}`,
            id: t.id,
            note: t.note ?? undefined,
            kind: sent ? "sent" : "received",
            time: t.timestamp,
            amount: t.amount,
            party: capitalise(other.name || other.number),
            number: other.number,
            status: "Success"
        }
    })
}

// Looks at the latest payments only, which is plenty to find a few frequent contacts
export async function getRecentRecipients(limit = 5) {
    const recent = await getActivity({ kind: "sent" }, 100);
    const seen = new Map<string, string>();
    for (const item of recent) {
        if (item.number && !seen.has(item.number)) {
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

// The demo PIN is shown to demo accounts only
export const DEMO_PIN = "1234";

export async function getPinStatus() {
    const { id, isDemo } = await requireUser();
    const record = await prisma.user.findUniqueOrThrow({ where: { id }, select: { pinHash: true } });
    return { hasPin: Boolean(record.pinHash), demo: demoMode() && isDemo };
}
