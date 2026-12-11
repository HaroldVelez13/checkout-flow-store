/**
 * Format price in cents to a localized currency string.
 * Accepts string or number cents. Guards against NaN.
 */
export function formatPrice(
  cents: string | number,
  currency: string = 'USD',
): string {
  const centsNum = typeof cents === 'string' ? parseInt(cents, 10) : cents;
  if (!Number.isFinite(centsNum)) {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency,
    }).format(0);
  }
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
  }).format(centsNum / 100);
}
