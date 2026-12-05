export const isMobileNumber = (value: unknown): value is string => typeof value === "string" && /^[6-9]\d{9}$/.test(value);

// Only allow returning to the send page, never to an address supplied by someone else
export const safeNext = (value: unknown) => typeof value === "string" && /^\/p2p\?to=\d{10}$/.test(value) ? value : "/dashboard";
