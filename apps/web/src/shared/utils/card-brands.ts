/**
 * Card brand constants - single source of truth.
 * Centralized visaRegex / mastercardRegex for all checkout modules.
 */

export const visaRegex = /^4[0-9]{12}(?:[0-9]{3})?$/;
export const mastercardRegex = /^(?:5[1-5][0-9]{2}|222[1-9]|22[3-9][0-9]|2[3-6][0-9]{2}|27[01][0-9]|2720)[0-9]{12}$/;

export type CardBrand = 'visa' | 'mastercard' | 'unknown';

export interface CardBrandInfo {
  regex: RegExp;
  name: string;
  pattern: string;
}

export const CARD_BRANDS: Record<CardBrand, CardBrandInfo> = {
  visa: {
    regex: visaRegex,
    name: 'Visa',
    pattern: '4-4-4-4',
  },
  mastercard: {
    regex: mastercardRegex,
    name: 'Mastercard',
    pattern: '4-4-4-4',
  },
  unknown: {
    regex: /.*/,
    name: 'Unknown',
    pattern: '4-4-4-4',
  },
};

export function detectCardBrand(number: string): CardBrand {
  const digits = number.replace(/\D/g, '');
  if (mastercardRegex.test(digits)) return 'mastercard';
  if (visaRegex.test(digits)) return 'visa';
  return 'unknown';
}

export function formatCardNumber(value: string): string {
  const digits = value.replace(/\D/g, '').slice(0, 16);
  const groups: string[] = [];
  for (let i = 0; i < digits.length; i += 4) {
    groups.push(digits.slice(i, i + 4));
  }
  return groups.join(' ');
}

export function onlyDigits(value: string): string {
  return value.replace(/\D/g, '');
}
