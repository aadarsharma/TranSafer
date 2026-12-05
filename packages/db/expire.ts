import type prisma from "./index";

export const DEPOSIT_TTL_MS = 24 * 60 * 60 * 1000;

// Deposits the bank never confirmed are marked failed after a day
export function expireDeposits(db: typeof prisma, userId: number, now = new Date()) {
    return db.onRampTransaction.updateMany({
        where: { userId, status: "Processing", startTime: { lt: new Date(now.getTime() - DEPOSIT_TTL_MS) } },
        data: { status: "Failure" }
    });
}
