import type { Activity } from "./types";
import { formatDate, formatTime } from "./format";

// Quote every cell, and neutralise text that a spreadsheet would run as a formula
function cell(value: string) {
    const safe = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
    return `"${safe.replace(/"/g, '""')}"`;
}

export function toCsv(items: Activity[]) {
    const rows = items.map(item => [
        formatDate(item.time),
        formatTime(item.time),
        item.kind,
        item.party,
        item.number ?? "",
        item.note ?? "",
        item.status,
        // Left unquoted so spreadsheets read it as a number; debits are negative
        (item.amount / 100).toFixed(2)
    ].map((value, i) => i === 7 ? `${item.kind === "sent" ? "-" : ""}${value}` : cell(value)).join(","));
    return ["Date,Time,Type,Party,Phone,Note,Status,Amount (INR)", ...rows].join("\r\n");
}

export function downloadCsv(items: Activity[]) {
    const url = URL.createObjectURL(new Blob(["\uFEFF" + toCsv(items)], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "transafer-statement.csv";
    link.click();
    URL.revokeObjectURL(url);
}
