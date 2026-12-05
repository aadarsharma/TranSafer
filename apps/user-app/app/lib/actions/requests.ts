"use server"
import prisma from "@repo/db/client";
import { verifyPin } from "@repo/db/pin";
import { payRequest } from "@repo/db/transfer";
import { revalidatePath } from "next/cache";
import { isValidAmount } from "../amount";
import { limit, TOO_MANY } from "../limit";
import { PIN_MESSAGES } from "../pinMessage";
import { requireUser } from "../session";

export async function createRequest(from: string, amount: number, note = "") {
    const user = await requireUser();
    if (!isValidAmount(amount)) {
        return { success: false, message: "Enter a valid amount" }
    }
    if (typeof from !== "string" || typeof note !== "string" || note.length > 60) {
        return { success: false, message: "Check the number and note" }
    }
    if (!(await limit(`request:${user.id}`, 15, 3600))) {
        return { success: false, message: TOO_MANY }
    }
    const payer = await prisma.user.findFirst({ where: { number: from, isDemo: user.isDemo }, select: { id: true } });
    if (!payer) {
        return { success: false, message: "No TranSafer account uses this number" }
    }
    if (payer.id === user.id) {
        return { success: false, message: "You cannot request money from yourself" }
    }
    await prisma.moneyRequest.create({ data: { requesterId: user.id, payerId: payer.id, amount, note: note.trim() || null } });
    revalidatePath("/", "layout");
    return { success: true, message: "Request sent" }
}

export async function respondToRequest(id: number, action: "pay" | "decline" | "cancel", pin = "") {
    const user = await requireUser();
    if (!Number.isInteger(id)) {
        return { success: false, message: "Invalid request" }
    }
    let done = false;
    if (action === "pay") {
        if (!(await limit(`send:${user.id}`, 20, 600))) {
            return { success: false, message: TOO_MANY }
        }
        const check = await verifyPin(prisma, user.id, pin);
        if (check !== "ok") {
            return { success: false, message: PIN_MESSAGES[check] }
        }
        const result = await payRequest(prisma, id, user.id);
        if (result === "insufficient") {
            return { success: false, message: "Insufficient funds" }
        }
        done = result === "sent";
    } else if (action === "decline" || action === "cancel") {
        const changed = await prisma.moneyRequest.updateMany({
            where: { id, status: "Pending", ...(action === "decline" ? { payerId: user.id } : { requesterId: user.id }) },
            data: { status: action === "decline" ? "Declined" : "Cancelled" }
        });
        done = changed.count === 1;
    }
    revalidatePath("/", "layout");
    return done ? { success: true, message: "Done" } : { success: false, message: "This request is no longer pending" }
}
