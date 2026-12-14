export const BASE_FEE_PERCENT = 0.05; // 5% base platform fee
export const WOMPI_FEE_PERCENT = 0.015; // 1.5% Wompi processing fee
export const DELIVERY_FEE_BOGOTA_CENTS = 6500; // 6500 cents = 65 COP delivery within Bogotá

/**
 * Calculate total amount in cents including fees.
 *
 * formula: subtotal = priceCents * quantity
 *          total = subtotal + baseFee(5%) + wompiFee(1.5%) + deliveryFee
 */
export function calculateAmountInCents(priceCents: number, quantity: number): number {
  const subtotal = priceCents * quantity;
  const baseFee = Math.round(subtotal * BASE_FEE_PERCENT);
  const wompiFee = Math.round(subtotal * WOMPI_FEE_PERCENT);
  const total = subtotal + baseFee + DELIVERY_FEE_BOGOTA_CENTS + wompiFee;
  return Math.max(total, 1); // ensure at least 1 cent
}
