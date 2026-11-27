export function quantityMinor(value: string): bigint | null {
    const match = /^(\d{1,15})(?:\.(\d{1,3}))?$/.exec(value);
    return match ? BigInt(match[1]) * BigInt(1000) + BigInt((match[2] ?? "").padEnd(3, "0")) : null;
}
export function exceedsStock(quantity: string, available: string): boolean {
    const requested = quantityMinor(quantity), stock = quantityMinor(available);
    return requested !== null && stock !== null && requested > stock;
}
