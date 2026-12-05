"use server"
import prisma from "@repo/db/client";
import { requireUser } from "../data";

export async function lookupRecipient(number: string) {
    const user = await requireUser();
    if (typeof number !== "string" || !/^\d{10}$/.test(number) || number === user.number) {
        return { found: false as const }
    }
    const other = await prisma.user.findUnique({ where: { number }, select: { name: true } });
    return other ? { found: true as const, name: other.name } : { found: false as const }
}
