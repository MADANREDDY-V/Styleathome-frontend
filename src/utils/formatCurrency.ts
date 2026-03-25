/** Indian Rupee display (no decimals, thousands grouped). */
export function formatINR(amount: number): string {
  return `₹${Math.round(amount).toLocaleString('en-IN')}`;
}

export function discountPercent(mrp: number, price: number): number {
  if (mrp <= 0 || mrp <= price) return 0;
  return Math.round((1 - price / mrp) * 100);
}
