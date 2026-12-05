import type prisma from "./index";

export const DEMO_TTL_MS = 24 * 60 * 60 * 1000;

// Removes visitor demo accounts older than a day, with their history. The shared demo
// contacts (numbers starting with 1) stay. An account that ever dealt with a real user is
// kept, because deleting it would erase part of that person's history.
export async function cleanupDemoAccounts(db: typeof prisma, now = new Date(), batch = 25) {
    const real = { isDemo: false };
    const expired = await db.user.findMany({
        where: {
            isDemo: true,
            number: { startsWith: "2" },
            createdAt: { lt: new Date(now.getTime() - DEMO_TTL_MS) },
            sentTransfers: { none: { toUser: real } },
            receivedTransfers: { none: { fromUser: real } },
            requestsMade: { none: { payer: real } },
            requestsReceived: { none: { requester: real } },
        },
        select: { id: true },
        orderBy: { createdAt: "asc" },
        take: batch
    });
    if (!expired.length) return 0;
    const ids = expired.map(u => u.id);
    const [, , , , removed] = await db.$transaction([
        db.moneyRequest.deleteMany({ where: { OR: [{ requesterId: { in: ids } }, { payerId: { in: ids } }] } }),
        db.p2pTransfer.deleteMany({ where: { OR: [{ fromUserId: { in: ids } }, { toUserId: { in: ids } }] } }),
        db.onRampTransaction.deleteMany({ where: { userId: { in: ids } } }),
        db.balance.deleteMany({ where: { userId: { in: ids } } }),
        db.user.deleteMany({ where: { id: { in: ids } } }),
    ]);
    return removed.count;
}
