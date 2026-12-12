/**
 * Shared validators for checkout forms.
 * Re-exports Luhn and card-brand detection from feature domain,
 * plus delivery form field validators.
 */

import { luhnValidate } from '@/features/checkout/domain/Luhn.js';
import { detectBrand } from '@/features/checkout/domain/card-brand.js';

/**
 * Valid email regex.
 */
export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

/**
 * Colombian phone: exactly 10 digits.
 */
export function isValidPhone(phone: string): boolean {
  return /^[0-9]{10}$/.test(phone);
}

/**
 * Minimum address length.
 */
export function isValidAddress(address: string, minLength = 10): boolean {
  return address.trim().length >= minLength;
}

/**
 * Luhn algorithm validation for card numbers.
 * Re-exported from feature domain for shared access.
 */
export { luhnValidate };

/**
 * Card brand detection: VISA /^4/, MasterCard /^5[1-5]/, Amex /^3[47]/.
 * Re-exported from feature domain for shared access.
 */
export { detectBrand };
