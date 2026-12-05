"use server"
import { getServerSession } from "next-auth";
import { revalidatePath } from "next/cache";
import { authOptions } from "../auth";
import { isValidAmount } from "../amount";
import prisma from "@repo/db/client";

export async function p2pTransfer(to: string, amount: number, note = "") {
    const session = await getServerSession(authOptions);
    const from = Number(session?.user?.id);
    if (!from) {
        return { success: false, message: "User not logged in" }
    }
    if (!isValidAmount(amount)) {
        return { success: false, message: "Enter a valid amount" }
    }
    if (typeof to !== "string" || !to.trim()) {
        return { success: false, message: "Enter a phone number" }
    }
    if (typeof note !== "string" || note.length > 60) {
        return { success: false, message: "Keep the note under 60 characters" }
    }
    const toUser = await prisma.user.findUnique({
        where: { number: to.trim() }
    });
    if (!toUser) {
        return { success: false, message: "User not found" }
    }
    if (toUser.id === from) {
        return { success: false, message: "You cannot send money to yourself" }
    }

    try {
        const sent = await prisma.$transaction(async (tx) => {
            // Lock both rows in a fixed order so opposite transfers cannot deadlock
            await tx.$queryRaw`SELECT * FROM "Balance" WHERE "userId" IN (${from}, ${toUser.id}) ORDER BY "userId" FOR UPDATE`;

            // Debit only if the balance still covers the amount
            const debit = await tx.balance.updateMany({
                where: { userId: from, amount: { gte: amount } },
                data: { amount: { decrement: amount } },
            });
            if (debit.count === 0) {
                return false;
            }

            await tx.balance.upsert({
                where: { userId: toUser.id },
                update: { amount: { increment: amount } },
                create: { userId: toUser.id, amount, locked: 0 },
            });

            await tx.p2pTransfer.create({
                data: {
                    fromUserId: from,
                    toUserId: toUser.id,
                    amount,
                    note: note.trim() || null,
                    timestamp: new Date()
                }
            });
            return true;
        });
        if (!sent) {
            return { success: false, message: "Insufficient funds" }
        }
    } catch (e) {
        console.error(e);
        return { success: false, message: "Transfer failed, please try again" }
    }

    revalidatePath("/", "layout");
    return { success: true, message: "Money sent" }
}
