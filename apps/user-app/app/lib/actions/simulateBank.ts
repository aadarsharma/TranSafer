"use server"
import prisma from "@repo/db/client";
import { settleDeposit } from "@repo/db/settle";
import { revalidatePath } from "next/cache";
import { requireUser } from "../session";
import { simulatorEnabled } from "../simulator";

export async function simulateBank(depositId: number, outcome: "Success" | "Failure") {
    if (!simulatorEnabled() || (outcome !== "Success" && outcome !== "Failure") || !Number.isInteger(depositId)) {
        return { success: false, message: "Not available" }
    }
    const user = await requireUser();
    const deposit = await prisma.onRampTransaction.findFirst({ where: { id: depositId, userId: user.id } });
    if (!deposit || !(await settleDeposit(prisma, deposit.token, outcome))) {
        return { success: false, message: "This deposit is no longer pending" }
    }
    revalidatePath("/", "layout");
    return { success: true, message: "Done" }
}
