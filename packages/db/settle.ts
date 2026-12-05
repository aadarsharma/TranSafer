import type prisma from "./index";
import { DEPOSIT_TTL_MS } from "./expire";

// Moves a processing deposit to its final state exactly once, crediting the wallet on success.
// Returns false if there is no processing deposit with this token.
export async function settleDeposit(db: typeof prisma, token: string, outcome: "Success" | "Failure") {
    return db.$transaction(async (tx) => {
        const deposit = await tx.onRampTransaction.findUnique({ where: { token } });
        if (!deposit) return false;
        if (outcome === "Success" && deposit.startTime.getTime() < Date.now() - DEPOSIT_TTL_MS) return false;

        // Claim the row first so a repeated or concurrent call cannot credit twice
        const claimed = await tx.onRampTransaction.updateMany({
            where: { token, status: "Processing" },
            data: { status: outcome }
        });
        if (claimed.count === 0) return false;

        if (outcome === "Success") {
            await tx.balance.upsert({
                where: { userId: deposit.userId },
                update: { amount: { increment: deposit.amount } },
                create: { userId: deposit.userId, amount: deposit.amount, locked: 0 }
            });
        }
        return true;
    });
}
