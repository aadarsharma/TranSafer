// Adds fictional users and about six months of activity. Safe to run more than once.
// It only adds records: existing balances go up by the net of the generated history.
import { PrismaClient } from '@prisma/client'
import bcrypt from "bcrypt";

const prisma = new PrismaClient()

const PEOPLE = [
    { number: '1111111111', name: 'alice', password: 'alice' },
    { number: '2222222222', name: 'bob', password: 'bob' },
    { number: '9876543210', name: 'Priya Nair', password: 'demo123' },
    { number: '9123456780', name: 'Rahul Verma', password: 'demo123' },
    { number: '9988776655', name: 'Ananya Iyer', password: 'demo123' },
    { number: '9812345678', name: 'Arjun Mehta', password: 'demo123' },
    { number: '9765432109', name: 'Sneha Kapoor', password: 'demo123' },
    { number: '9654321098', name: 'Vikram Singh', password: 'demo123' },
];

const NOTES = ["Dinner", "Rent share", "Groceries", "Movie tickets", "Cab fare", "Electricity bill", "Goa trip", "Birthday gift", "Chai and snacks", "Concert tickets"];
const BANKS = ["HDFC Bank", "Axis Bank"];
const DAY = 24 * 60 * 60 * 1000;

// Seeded generator so every run on a fresh database produces the same history
let state = 42;
const random = () => (state = (state * 16807) % 2147483647) / 2147483647;
const between = (min: number, max: number) => Math.floor(min + random() * (max - min + 1));
const pick = <T,>(items: T[]) => items[between(0, items.length - 1)]!;

async function main() {
    if (await prisma.onRampTransaction.findFirst({ where: { token: { startsWith: "demo-" } } })) {
        console.log("Demo data already present, nothing to do");
        return;
    }

    const ids: number[] = [];
    for (const person of PEOPLE) {
        const user = await prisma.user.upsert({
            where: { number: person.number },
            update: {},
            create: { number: person.number, name: person.name, password: await bcrypt.hash(person.password, 10) }
        });
        ids.push(user.id);
    }

    const now = Date.now();
    const gained = new Map<number, number>(ids.map(id => [id, 0]));
    const deposits: { userId: number; amount: number; startTime: Date; status: "Success" | "Failure" | "Processing"; provider: string; token: string }[] = [];
    const transfers: { fromUserId: number; toUserId: number; amount: number; timestamp: Date; note: string }[] = [];
    let n = 0;
    const deposit = (userId: number, amount: number, time: number, status: "Success" | "Failure" | "Processing") => {
        deposits.push({ userId, amount, status, startTime: new Date(time), provider: pick(BANKS), token: `demo-${++n}` });
        if (status === "Success") gained.set(userId, gained.get(userId)! + amount);
    };

    for (let daysAgo = 180; daysAgo >= 1; daysAgo--) {
        const time = () => now - daysAgo * DAY + between(-8, 8) * 60 * 60 * 1000;
        if (daysAgo % 30 === 0) {
            for (const id of ids) deposit(id, between(50, 150) * 10000, now - daysAgo * DAY, "Success");
        }
        if (random() < 0.05) deposit(ids[0]!, between(5, 40) * 10000, time(), "Failure");
        for (let i = between(0, 3); i > 0; i--) {
            // Alice takes part in about half of all transfers so the demo account has plenty to show
            let from = random() < 0.3 ? ids[0]! : pick(ids);
            let to = random() < 0.25 ? ids[0]! : pick(ids);
            if (from === to) continue;
            const amount = between(2, 80) * 5000;
            if (gained.get(from)! < amount) continue;
            gained.set(from, gained.get(from)! - amount);
            gained.set(to, gained.get(to)! + amount);
            transfers.push({ fromUserId: from, toUserId: to, amount, timestamp: new Date(time()), note: pick(NOTES) });
        }
    }
    deposit(ids[0]!, 250000, now - 60 * 60 * 1000, "Processing");

    await prisma.$transaction([
        prisma.onRampTransaction.createMany({ data: deposits }),
        prisma.p2pTransfer.createMany({ data: transfers }),
        ...ids.map(userId => prisma.balance.upsert({
            where: { userId },
            update: { amount: { increment: gained.get(userId)! } },
            create: { userId, amount: gained.get(userId)!, locked: 0 }
        }))
    ]);
    console.log(`Added ${PEOPLE.length} people, ${deposits.length} deposits and ${transfers.length} transfers`);
}

main()
    .catch((e) => { console.error(e); process.exitCode = 1 })
    .finally(() => prisma.$disconnect())
