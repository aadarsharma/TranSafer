import bcrypt from "bcrypt";
import type prisma from "./index";
import { allow } from "./rateLimit";

export type PinResult = "ok" | "missing" | "wrong" | "locked";

export const isPin = (value: unknown): value is string => typeof value === "string" && /^\d{4}$/.test(value);

export const hashPin = (pin: string) => bcrypt.hash(pin, 10);

// A four digit PIN is only safe with a strict attempt limit. Every attempt is counted
// before checking, so parallel guesses cannot slip through, and a correct PIN clears the count.
export async function verifyPin(db: typeof prisma, userId: number, pin: unknown): Promise<PinResult> {
    const user = await db.user.findUnique({ where: { id: userId }, select: { pinHash: true } });
    if (!user?.pinHash) return "missing";
    if (!isPin(pin)) return "wrong";
    const short = `pin:${userId}`, daily = `pin-day:${userId}`;
    if (!(await allow(db, short, 5, 900)) || !(await allow(db, daily, 15, 86400))) return "locked";
    if (!(await bcrypt.compare(pin, user.pinHash))) return "wrong";
    await db.rateLimit.deleteMany({ where: { key: { in: [short, daily] } } });
    return "ok";
}
