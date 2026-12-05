"use server";
import { randomUUID } from "crypto";
import { revalidatePath } from "next/cache";
import { currentUser } from "../session";
import { isValidAmount } from "../amount";
import { SUPPORTED_BANKS } from "../banks";
import prisma from "@repo/db/client";

export async function createOnRampTransactions(amount: number, provider: string) {
    const userId = (await currentUser())?.id;
    if (!userId) {
        return { success: false, message: "User not logged in" }
    }
    if (!isValidAmount(amount)) {
        return { success: false, message: "Enter a valid amount" }
    }
    if (!SUPPORTED_BANKS.some(bank => bank.name === provider)) {
        return { success: false, message: "Unsupported bank" }
    }
    await prisma.onRampTransaction.create({
        data: {
            userId,
            amount,
            status: "Processing",
            startTime: new Date(),
            provider,
            // In a real integration the bank would issue this token
            token: randomUUID()
        }
    })
    revalidatePath("/", "layout");
    return { success: true, message: "Onramp transaction created successfully" }
}
