"use server"
import prisma from "@repo/db/client";
import { limit } from "../limit";
import { requireUser } from "../session";

export async function lookupRecipient(number: string) {
    const user = await requireUser();
    if (typeof number !== "string" || !/^\d{10}$/.test(number) || number === user.number) {
        return { found: false as const }
    }
    if (!(await limit(`lookup:${user.id}`, 30, 600))) {
        return { found: false as const, limited: true }
    }
    const other = await prisma.user.findFirst({ where: { number, isDemo: user.isDemo }, select: { name: true } });
    return other ? { found: true as const, name: other.name } : { found: false as const }
}
