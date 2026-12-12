/**
 * Format price in cents to a localized COP currency string.
 * Accepts string or number cents. Pure helper, no let, no mutation.
 * Defaults to COP (Colombian Peso) with es-CO locale, no decimals.
 * Guards against NaN / undefined so it never renders "$ NaN".
 */
export function formatPrice(cents: string | number): string {
  const n = typeof cents === 'string' ? parseInt(cents, 10) : cents;
  if (typeof n !== 'number' || Number.isNaN(n) || n < 0) {
    return '$ 0';
  }
  return new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(n / 100);
}
