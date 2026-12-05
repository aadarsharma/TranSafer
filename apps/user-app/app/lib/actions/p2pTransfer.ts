"use server"
import prisma from "@repo/db/client";
import { verifyPin } from "@repo/db/pin";
import { transferMoney } from "@repo/db/transfer";
import { revalidatePath } from "next/cache";
import { isValidAmount } from "../amount";
import { limit, TOO_MANY } from "../limit";
import { PIN_MESSAGES } from "../pinMessage";
import { currentUser } from "../session";

export async function p2pTransfer(to: string, amount: number, note = "", requestId = "", pin = "") {
    const user = await currentUser();
    if (!user) {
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
    if (typeof requestId !== "string" || requestId.length > 64) {
        return { success: false, message: "Invalid request" }
    }
    if (!(await limit(`send:${user.id}`, 20, 600))) {
        return { success: false, message: TOO_MANY }
    }
    const check = await verifyPin(prisma, user.id, pin);
    if (check !== "ok") {
        return { success: false, message: PIN_MESSAGES[check] }
    }
    const toUser = await prisma.user.findFirst({ where: { number: to.trim(), isDemo: user.isDemo } });
    if (!toUser) {
        return { success: false, message: "User not found" }
    }
    if (toUser.id === user.id) {
        return { success: false, message: "You cannot send money to yourself" }
    }

    try {
        const result = await transferMoney(prisma, {
            fromId: user.id,
            toId: toUser.id,
            amount,
            note: note.trim(),
            // Scoped to the sender so one user's ids cannot collide with another's
            requestId: requestId ? `${user.id}:${requestId}` : null
        });
        if (result === "insufficient") {
            return { success: false, message: "Insufficient funds" }
        }
        if (result === "unavailable") {
            return { success: false, message: "Transfer not possible" }
        }
    } catch (e) {
        console.error(e);
        return { success: false, message: "Transfer failed, please try again" }
    }

    revalidatePath("/", "layout");
    return { success: true, message: "Money sent" }
}
