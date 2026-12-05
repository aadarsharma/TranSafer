import { Prisma } from "@prisma/client";
import type prisma from "./index";

export type ActivityKind = "deposit" | "sent" | "received";

export interface ActivityRow {
    kind: ActivityKind;
    id: number;
    time: Date;
    amount: number;
    party: string;
    number: string | null;
    note: string | null;
    status: "Success" | "Processing" | "Failure";
}

export interface ActivityFilter {
    kind?: ActivityKind;
    search?: string;
    since?: Date;
}

// Deposits and transfers live in different tables, so they are combined in the database
// to let it sort, filter and page them together.
function source(userId: number, { kind, search, since }: ActivityFilter) {
    const conditions = [Prisma.sql`TRUE`];
    if (kind) conditions.push(Prisma.sql`"kind" = ${kind}`);
    if (since) conditions.push(Prisma.sql`"time" >= (${since.toISOString()}::timestamptz AT TIME ZONE 'UTC')`);
    if (search) {
        // Treat %, _ and \ as ordinary characters
        const pattern = `%${search.replace(/[\\%_]/g, "\\$&")}%`;
        conditions.push(Prisma.sql`("party" ILIKE ${pattern} OR "number" ILIKE ${pattern} OR "note" ILIKE ${pattern})`);
    }
    return Prisma.sql`FROM (
        SELECT 'deposit' AS "kind", d."id", d."startTime" AS "time", d."amount", d."provider" AS "party",
               NULL::text AS "number", NULL::text AS "note", d."status"::text AS "status"
        FROM "OnRampTransaction" d
        WHERE d."userId" = ${userId}
        UNION ALL
        SELECT CASE WHEN t."fromUserId" = ${userId} THEN 'sent' ELSE 'received' END, t."id", t."timestamp", t."amount",
               COALESCE(NULLIF(o."name", ''), o."number"), o."number", t."note", 'Success'
        FROM "p2pTransfer" t
        JOIN "User" o ON o."id" = CASE WHEN t."fromUserId" = ${userId} THEN t."toUserId" ELSE t."fromUserId" END
        WHERE t."fromUserId" = ${userId} OR t."toUserId" = ${userId}
    ) AS activity
    WHERE ${Prisma.join(conditions, " AND ")}`;
}

export function findActivity(db: typeof prisma, userId: number, filter: ActivityFilter = {}, take?: number, skip = 0) {
    const page = take === undefined ? Prisma.empty : Prisma.sql`LIMIT ${take} OFFSET ${skip}`;
    return db.$queryRaw<ActivityRow[]>`SELECT * ${source(userId, filter)} ORDER BY "time" DESC, "kind", "id" DESC ${page}`;
}

export async function countActivity(db: typeof prisma, userId: number, filter: ActivityFilter = {}) {
    const rows = await db.$queryRaw<{ total: number }[]>`SELECT COUNT(*)::int AS "total" ${source(userId, filter)}`;
    return rows[0]?.total ?? 0;
}
