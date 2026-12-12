/**
 * Pricing util for checkout totals.
 * All amounts in integer cents.
 * Total = productAmount + baseFee (5%) + deliveryFee + wompiFee (1.5%).
 */

import {
  BASE_FEE_PERCENT,
  DEFAULT_DELIVERY_FEE_CENTS,
  DELIVERY_FEES,
  FREE_DELIVERY_THRESHOLD_CENTS,
} from '@/shared/constants/fees';

/**
 * Calculate base fee (5% of product amount, always added).
 */
export function calculateBaseFee(productAmountCents: number): number {
  return Math.round(productAmountCents * BASE_FEE_PERCENT);
}

/**
 * Calculate Wompi fee (1.5% of product amount).
 */
export function calculateWompiFee(productAmountCents: number): number {
  return Math.round(productAmountCents * 0.015);
}

/**
 * Calculate delivery fee based on city and product amount.
 * Free from FREE_DELIVERY_THRESHOLD_CENTS.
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
 * Calculate grand total: product + base fee + delivery fee + wompi fee.
 */
export function calculateTotal(
  productAmountCents: number,
  baseFeeCents: number,
  deliveryFeeCents: number,
  wompiFeeCents: number,
): number {
  return (
    productAmountCents + baseFeeCents + deliveryFeeCents + wompiFeeCents
  );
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
