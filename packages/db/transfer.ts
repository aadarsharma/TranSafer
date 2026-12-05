import type { Prisma } from "@prisma/client";
import type prisma from "./index";

export type TransferResult = "sent" | "insufficient" | "duplicate" | "unavailable";

interface TransferInput {
    fromId: number;
    toId: number;
    amount: number;
    note?: string | null;
    // Supplied by the client so a retried request cannot send the money twice
    requestId?: string | null;
}

async function move(tx: Prisma.TransactionClient, { fromId, toId, amount, note, requestId }: TransferInput): Promise<TransferResult> {
    if (!Number.isInteger(amount) || amount <= 0 || fromId === toId) return "unavailable";

    // Demo play money and real accounts never mix
    const parties = await tx.user.findMany({ where: { id: { in: [fromId, toId] } }, select: { isDemo: true } });
    if (parties.length !== 2 || parties[0]!.isDemo !== parties[1]!.isDemo) return "unavailable";

    // Lock both rows in a fixed order so opposite transfers cannot deadlock
    await tx.$queryRaw`SELECT * FROM "Balance" WHERE "userId" IN (${fromId}, ${toId}) ORDER BY "userId" FOR UPDATE`;

    if (requestId && await tx.p2pTransfer.findUnique({ where: { requestId } })) return "duplicate";

    // Debit only if the balance still covers the amount
    const debit = await tx.balance.updateMany({
        where: { userId: fromId, amount: { gte: amount } },
        data: { amount: { decrement: amount } },
    });
    if (debit.count === 0) return "insufficient";

    await tx.balance.upsert({
        where: { userId: toId },
        update: { amount: { increment: amount } },
        create: { userId: toId, amount, locked: 0 },
    });
    await tx.p2pTransfer.create({
        data: { fromUserId: fromId, toUserId: toId, amount, note: note || null, requestId: requestId || null, timestamp: new Date() }
    });
    return "sent";
}

export function transferMoney(db: typeof prisma, input: TransferInput) {
    return db.$transaction(tx => move(tx, input));
}

class NotPaid extends Error {
    constructor(readonly result: TransferResult) { super(result) }
}

// Pays a pending request exactly once. If the money cannot move, the request stays pending.
export async function payRequest(db: typeof prisma, requestId: number, payerId: number): Promise<TransferResult> {
    try {
        return await db.$transaction(async tx => {
            const claimed = await tx.moneyRequest.updateMany({
                where: { id: requestId, payerId, status: "Pending" },
                data: { status: "Paid" }
            });
            if (claimed.count === 0) return "unavailable";
            const request = await tx.moneyRequest.findUniqueOrThrow({ where: { id: requestId } });
            const result = await move(tx, { fromId: payerId, toId: request.requesterId, amount: request.amount, note: request.note });
            if (result !== "sent") throw new NotPaid(result);
            return result;
        });
    } catch (e) {
        if (e instanceof NotPaid) return e.result;
        throw e;
    }
}
