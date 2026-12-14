/**
 * Fee calculation business logic for checkout summary.
 * All amounts in integer cents.
 * Constants are centralized in src/shared/constants/fees.ts.
 */

import {
  BASE_FEE_PERCENT,
  DEFAULT_DELIVERY_FEE_CENTS,
  DELIVERY_FEES,
  FREE_DELIVERY_THRESHOLD_CENTS,
} from '@/shared/constants/fees';

/**
 * Wompi processing fee percent (1.5%).
 */
export const WOMPI_FEE_PERCENT = 0.015;

/**
 * Calculate base fee (BASE_FEE_PERCENT of product amount, always added).
 */
export function calculateBaseFee(productAmountCents: number): number {
  return Math.round(productAmountCents * BASE_FEE_PERCENT);
}

/**
 * Calculate Wompi processing fee (WOMPI_FEE_PERCENT of product amount).
 */
export function calculateWompiFee(productAmountCents: number): number {
  return Math.round(productAmountCents * WOMPI_FEE_PERCENT);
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
 * Calculate total: product + base fee + Wompi fee + delivery fee.
 * Matches backend create-transaction use-case amountInCents calculation.
 */
export function calculateTotal(
  productAmountCents: number,
  baseFeeCents: number,
  wompiFeeCents: number,
  deliveryFeeCents: number,
): number {
  return productAmountCents + baseFeeCents + wompiFeeCents + deliveryFeeCents;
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
