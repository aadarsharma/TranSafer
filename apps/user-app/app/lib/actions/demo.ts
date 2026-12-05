"use server"
import { randomBytes, randomInt } from "crypto";
import prisma from "@repo/db/client";
import bcrypt from "bcrypt";
import { cleanupDemoAccounts } from "@repo/db/demoCleanup";
import { hashPin } from "@repo/db/pin";
import { DEMO_PIN } from "../data";
import { clientIp, limit, TOO_MANY } from "../limit";
import { demoMode } from "../simulator";

// Demo numbers start with 1 or 2, which sign-up rejects, so they never clash with real accounts
const CONTACTS = [
    { number: "1000000001", name: "Priya Nair" },
    { number: "1000000002", name: "Rahul Verma" },
    { number: "1000000003", name: "Ananya Iyer" },
];
const DAY = 24 * 60 * 60 * 1000;

// Gives each visitor a private account filled with fictional history
export async function createDemoAccount() {
    if (!demoMode()) {
        return { success: false as const, message: "Not available" }
    }
    if (!(await limit(`demo:${await clientIp()}`, 5, 3600))) {
        return { success: false as const, message: TOO_MANY }
    }
    // Tidy up earlier visitors; a failure here must not block this one
    await cleanupDemoAccounts(prisma).catch(e => console.error(e));
    const password = randomBytes(18).toString("base64url");
    const number = `2${String(randomInt(0, 1_000_000_000)).padStart(9, "0")}`;
    const unusable = await bcrypt.hash(randomBytes(32).toString("hex"), 10);
    const contacts: number[] = [];
    for (const contact of CONTACTS) {
        const user = await prisma.user.upsert({ where: { number: contact.number }, update: { isDemo: true }, create: { ...contact, isDemo: true, password: unusable, Balance: { create: { amount: 5000000, locked: 0 } } } });
        contacts.push(user.id);
    }
    const [priya, rahul, ananya] = contacts as [number, number, number];
    const ago = (days: number) => new Date(Date.now() - days * DAY);

    const deposits = [150, 120, 90, 60, 30, 2].map(days => ({ days, amount: 1500000 }));
    const sent = [[140, priya, 420000, "Rent share"], [100, rahul, 180000, "Goa trip"], [75, ananya, 95000, "Groceries"], [45, priya, 420000, "Rent share"], [12, rahul, 60000, "Movie tickets"], [3, ananya, 125000, "Birthday gift"]] as const;
    const received = [[110, rahul, 90000, "Dinner"], [50, ananya, 240000, "Concert tickets"], [8, priya, 35000, "Cab fare"]] as const;
    const total = (items: readonly (readonly [number, number, number, string])[]) => items.reduce((sum, item) => sum + item[2], 0);
    const balance = deposits.reduce((sum, d) => sum + d.amount, 0) - total(sent) + total(received);

    await prisma.$transaction(async tx => {
        const user = await tx.user.create({ data: { number, name: "Demo User", isDemo: true, password: await bcrypt.hash(password, 10), pinHash: await hashPin(DEMO_PIN), Balance: { create: { amount: balance, locked: 0 } } } });
        await tx.onRampTransaction.createMany({ data: deposits.map(d => ({ userId: user.id, amount: d.amount, status: "Success" as const, provider: "HDFC Bank", startTime: ago(d.days), token: randomBytes(16).toString("hex") })) });
        await tx.p2pTransfer.createMany({ data: [
            ...sent.map(([days, to, amount, note]) => ({ fromUserId: user.id, toUserId: to, amount, note, timestamp: ago(days) })),
            ...received.map(([days, from, amount, note]) => ({ fromUserId: from, toUserId: user.id, amount, note, timestamp: ago(days) })),
        ] });
        await tx.moneyRequest.create({ data: { requesterId: priya, payerId: user.id, amount: 75000, note: "Electricity bill" } });
    }, { timeout: 15000 });

    return { success: true as const, number, password }
}
