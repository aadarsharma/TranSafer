export function formatINR(paise: number) {
    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        minimumFractionDigits: paise % 100 === 0 ? 0 : 2
    }).format(paise / 100);
}

export function formatDate(date: Date) {
    return new Intl.DateTimeFormat("en-IN", {
        day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata"
    }).format(date);
}

export function formatTime(date: Date) {
    return new Intl.DateTimeFormat("en-IN", {
        hour: "numeric", minute: "2-digit", timeZone: "Asia/Kolkata"
    }).format(date);
}

// Returns the amount in paise, or null if the input is not a valid positive rupee amount
export function parseRupees(input: string) {
    if (!/^\d+(\.\d{1,2})?$/.test(input)) return null;
    const paise = Math.round(Number(input) * 100);
    return paise > 0 ? paise : null;
}

// Keeps only what can be part of a rupee amount while the user types
export function cleanAmountInput(input: string) {
    const [whole = "", ...rest] = input.replace(/[^\d.]/g, "").split(".");
    return rest.length ? `${whole}.${rest.join("").slice(0, 2)}` : whole;
}
