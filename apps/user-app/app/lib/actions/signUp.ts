"use server"
import prisma from "@repo/db/client";
import bcrypt from "bcrypt";
import { clientIp, limit, TOO_MANY } from "../limit";
import { isMobileNumber } from "../phone";

export async function signUp(name: string, phone: string, password: string) {
    if (typeof name !== "string" || !name.trim() || name.trim().length > 40) {
        return { success: false, message: "Enter your name (up to 40 characters)" }
    }
    if (!isMobileNumber(phone)) {
        return { success: false, message: "Enter a 10-digit mobile number starting with 6 to 9" }
    }
    if (typeof password !== "string" || password.length < 8 || password.length > 72) {
        return { success: false, message: "The password needs 8 to 72 characters" }
    }
    if (!(await limit(`signup:${await clientIp()}`, 5, 3600))) {
        return { success: false, message: TOO_MANY }
    }
    if (await prisma.user.findUnique({ where: { number: phone }, select: { id: true } })) {
        return { success: false, message: "An account with this number already exists" }
    }
    try {
        await prisma.user.create({
            data: { name: name.trim(), number: phone, password: await bcrypt.hash(password, 10), Balance: { create: { amount: 0, locked: 0 } } }
        });
    } catch (e) {
        console.error(e);
        return { success: false, message: "Could not create the account. Please try again." }
    }
    return { success: true, message: "Account created" }
}
