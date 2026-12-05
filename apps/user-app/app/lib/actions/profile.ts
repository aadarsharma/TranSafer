"use server"
import prisma from "@repo/db/client";
import { hashPin, isPin } from "@repo/db/pin";
import bcrypt from "bcrypt";
import { revalidatePath } from "next/cache";
import { limit, TOO_MANY } from "../limit";
import { requireUser } from "../session";

export async function updateName(name: string) {
    const user = await requireUser();
    const trimmed = typeof name === "string" ? name.trim() : "";
    if (!trimmed || trimmed.length > 40) {
        return { success: false, message: "Enter a name of up to 40 characters" }
    }
    await prisma.user.update({ where: { id: user.id }, data: { name: trimmed } });
    revalidatePath("/", "layout");
    return { success: true, message: "Name saved" }
}

export async function changePassword(current: string, next: string) {
    const user = await requireUser();
    if (typeof current !== "string" || typeof next !== "string" || next.length < 8 || next.length > 72) {
        return { success: false, message: "The new password needs 8 to 72 characters" }
    }
    if (!(await limit(`password:${user.id}`, 5, 900))) {
        return { success: false, message: TOO_MANY }
    }
    const record = await prisma.user.findUniqueOrThrow({ where: { id: user.id }, select: { password: true } });
    if (!(await bcrypt.compare(current, record.password))) {
        return { success: false, message: "Current password is incorrect" }
    }
    await prisma.user.update({ where: { id: user.id }, data: { password: await bcrypt.hash(next, 10), sessionVersion: { increment: 1 } } });
    return { success: true, message: "Password changed" }
}

export async function setPin(password: string, pin: string) {
    const user = await requireUser();
    if (!isPin(pin)) {
        return { success: false, message: "The PIN must be 4 digits" }
    }
    if (typeof password !== "string") {
        return { success: false, message: "Enter your password" }
    }
    if (!(await limit(`password:${user.id}`, 5, 900))) {
        return { success: false, message: TOO_MANY }
    }
    const record = await prisma.user.findUniqueOrThrow({ where: { id: user.id }, select: { password: true } });
    if (!(await bcrypt.compare(password, record.password))) {
        return { success: false, message: "Password is incorrect" }
    }
    await prisma.user.update({ where: { id: user.id }, data: { pinHash: await hashPin(pin) } });
    revalidatePath("/", "layout");
    return { success: true, message: "PIN saved" }
}
