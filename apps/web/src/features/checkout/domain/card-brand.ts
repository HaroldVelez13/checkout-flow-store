/**
 * Card brand detection and formatting - single source of truth.
 *
 * All card brand regexes, detection, and formatting live here.
 * Other modules must import from this file, not define their own regexes.
 */

import {
  visaRegex as centralVisaRegex,
  mastercardRegex as centralMastercardRegex,
} from '@/shared/constants/card.js';

export type Brand = 'visa' | 'mastercard' | 'amex' | 'unknown';

export interface CardBrandInfo {
  regex: RegExp;
  name: string;
  logo: string;
  pattern: string; // e.g. "4-4-4-4" or "4-6-5"
}

export const CARD_BRANDS: Record<Brand, CardBrandInfo> = {
  visa: {
    regex: centralVisaRegex,
    name: 'Visa',
    logo: 'credit_card',
    pattern: '4-4-4-4',
  },
  mastercard: {
    regex: centralMastercardRegex,
    name: 'Mastercard',
    logo: 'credit_card',
    pattern: '4-4-4-4',
  },
  amex: {
    regex: /^3[47][0-9]{13}$/,
    name: 'American Express',
    logo: 'credit_card',
    pattern: '4-6-5',
  },
  unknown: {
    regex: /.*/,
    name: 'Unknown',
    logo: 'credit_card',
    pattern: '4-4-4-4',
  },
};

/**
 * Detect card brand from a card number string.
 * Returns the brand or 'unknown' if no match.
 */
export function detectBrand(number: string): Brand {
  const cleaned = number.replace(/\D/g, '');

  // Check Amex first (distinct pattern)
  if (CARD_BRANDS.amex.regex.test(cleaned)) return 'amex';
  if (CARD_BRANDS.visa.regex.test(cleaned)) return 'visa';
  if (CARD_BRANDS.mastercard.regex.test(cleaned)) return 'mastercard';

  return 'unknown';
}

/**
 * Format card number with spaces according to brand pattern.
 * Visa/Mastercard: 4-4-4-4, Amex: 4-6-5.
 */
export function formatCardNumber(number: string): string {
  const digits = number.replace(/\D/g, '');
  const brand = detectBrand(digits);
  const pattern = CARD_BRANDS[brand].pattern;

  const groups: string[] = [];
  let i = 0;

  if (pattern === '4-6-5') {
    // Amex: 4-6-5
    groups.push(digits.slice(0, 4));
    i += 4;
    groups.push(digits.slice(i, i + 6));
    i += 6;
    groups.push(digits.slice(i, i + 5));
  } else {
    // Standard: 4-4-4-4
    for (; i < digits.length; i += 4) {
      groups.push(digits.slice(i, i + 4));
    }
  }

  return groups.filter(Boolean).join(' ');
}

/**
 * Remove all non-digit characters from a card number.
 */
export function unformatCardNumber(value: string): string {
  return value.replace(/\D/g, '');
}
