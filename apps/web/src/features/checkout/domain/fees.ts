/**
 * Fee calculation business logic for checkout summary.
 * All amounts in integer cents.
 */

export const BASE_FEE_RATE = 0.05; // 5%

/**
 * Delivery fee per city in cents.
 */
export const DELIVERY_FEES: Record<string, number> = {
  bogota: 6500, // 65.00 COP
  medellin: 12000,
  cali: 12000,
  barranquilla: 12000,
  cartagena: 12000,
  bucaramanga: 12000,
};

// Free delivery threshold: $150.00 = 15000000 cents
export const FREE_DELIVERY_THRESHOLD_CENTS = 15000000;

/**
 * Default delivery fee when city is not in the map.
 */
export const DEFAULT_DELIVERY_FEE_CENTS = 12000;

/**
 * Calculate base fee (5% of product amount, always added).
 */
export function calculateBaseFee(productAmountCents: number): number {
  return Math.round(productAmountCents * BASE_FEE_RATE);
}

/**
 * Calculate delivery fee based on city and product amount.
 * Free from $150.00 (15000000 cents).
 */
export function calculateDeliveryFee(
  productAmountCents: number,
  city: string,
): number {
  if (productAmountCents >= FREE_DELIVERY_THRESHOLD_CENTS) {
    return 0;
  }
  const normalizedCity = city.toLowerCase().trim();
  return DELIVERY_FEES[normalizedCity] ?? DEFAULT_DELIVERY_FEE_CENTS;
}

/**
 * Calculate total: product + base fee + delivery fee.
 */
export function calculateTotal(
  productAmountCents: number,
  baseFeeCents: number,
  deliveryFeeCents: number,
): number {
  return productAmountCents + baseFeeCents + deliveryFeeCents;
}

/**
 * Format money in cents to COP currency string.
 */
export function formatMoneyCents(cents: number): string {
  return new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(cents / 100);
}
