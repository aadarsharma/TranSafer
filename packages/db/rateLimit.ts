import type prisma from "./index";

// Fixed-window counter kept in the database so it works across serverless instances.
// Returns false once `key` has been used more than `limit` times in the window.
export async function allow(db: typeof prisma, key: string, limit: number, windowSeconds: number) {
    const now = new Date();
    const resetAt = new Date(now.getTime() + windowSeconds * 1000);
    const rows = await db.$queryRaw<{ count: number }[]>`
        INSERT INTO "RateLimit" ("key", "count", "resetAt") VALUES (${key}, 1, ${resetAt})
        ON CONFLICT ("key") DO UPDATE SET
            "count" = CASE WHEN "RateLimit"."resetAt" <= ${now} THEN 1 ELSE "RateLimit"."count" + 1 END,
            "resetAt" = CASE WHEN "RateLimit"."resetAt" <= ${now} THEN ${resetAt} ELSE "RateLimit"."resetAt" END
        RETURNING "count"`;
    return Number(rows[0]?.count ?? 1) <= limit;
}
