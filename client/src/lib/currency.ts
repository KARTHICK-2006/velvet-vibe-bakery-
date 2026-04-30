/**
 * VelvetVibe Currency Formatter
 * Uses Intl.NumberFormat with en-IN locale for INR (₹) formatting.
 * Usage: formatCurrency(850) → "₹850" | formatCurrency("1299.50") → "₹1,299.50"
 */
const formatter = new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
});

export function formatCurrency(amount: number | string): string {
    return formatter.format(Number(amount));
}
