import type { Activity } from "./types";

export const PAGE_SIZE = 20;
const KINDS: Activity["kind"][] = ["deposit", "sent", "received"];

type Params = Record<string, string | string[] | undefined>;

// Reads filters from a URL, ignoring anything unexpected
export function parseFilters(params: Params) {
    const one = (value: Params[string]) => typeof value === "string" ? value : "";
    const page = Number(one(params.page));
    return {
        kind: KINDS.find(k => k === one(params.type)),
        search: one(params.q).trim().slice(0, 60),
        page: Number.isInteger(page) && page > 0 ? Math.min(page, 100000) : 1
    };
}

export function filterQuery({ kind, search, page }: { kind?: string; search?: string; page?: number }) {
    const query = new URLSearchParams();
    if (kind) query.set("type", kind);
    if (search) query.set("q", search);
    if (page && page > 1) query.set("page", String(page));
    const text = query.toString();
    return text ? `?${text}` : "";
}
