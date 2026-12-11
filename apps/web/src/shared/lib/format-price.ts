/**
 * Format price in cents to a localized COP currency string.
 * Accepts string or number cents. Pure helper, no let, no mutation.
 * Defaults to COP (Colombian Peso) with es-CO locale, no decimals.
 */
export function formatPrice(cents: string | number): string {
  const n = typeof cents === 'string' ? parseInt(cents, 10) : cents;
  return new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(n / 100);
}
