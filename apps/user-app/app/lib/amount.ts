// Amounts are stored in paise (rupees * 100) in a 32-bit integer column.
const MAX_AMOUNT = 2_147_483_647;

export function isValidAmount(amount: unknown): amount is number {
    return typeof amount === "number" && Number.isInteger(amount) && amount > 0 && amount <= MAX_AMOUNT;
}
