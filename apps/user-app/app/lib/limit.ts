import prisma from "@repo/db/client";
import { allow } from "@repo/db/rateLimit";
import { headers } from "next/headers";

export const TOO_MANY = "Too many attempts. Please wait a few minutes and try again.";

export const limit = (key: string, max: number, windowSeconds: number) => allow(prisma, key, max, windowSeconds);

// Vercel sets this header itself; when self-hosting, set it at a trusted proxy
export const clientIp = async () => (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
