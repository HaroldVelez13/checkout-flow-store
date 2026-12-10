/**
 * Card number formatting utilities with caret preservation.
 * Card brand detection and regexes are centralized in card-brand.ts.
 * This file handles formatted input with caret positioning.
 */

import {
  detectBrand as detectBrandFromCentral,
  formatCardNumber as formatCardNumberCentral,
  unformatCardNumber as unformatCardNumberCentral,
  type Brand,
} from './card-brand.js';

export type CardBrand = Brand;

/**
 * Detect card brand from a card number string.
 * Delegates to card-brand.ts (single source of truth).
 */
export function detectCardBrand(cardNumber: string): CardBrand {
  return detectBrandFromCentral(cardNumber);
}

/**
 * Format card number with spaces according to brand pattern.
 * Delegates to card-brand.ts (single source of truth).
 */
export function formatCardNumber(value: string): string {
  return formatCardNumberCentral(value);
}

/**
 * Remove all non-digit characters from a card number.
 */
export function unformatCardNumber(value: string): string {
  return unformatCardNumberCentral(value);
}

/**
 * Get the Material Symbols icon name for a card brand.
 */
export function getCardBrandIcon(_brand: CardBrand): string {
  return 'credit_card';
}

/**
 * Calculate caret-aware insertion when user types a digit in the middle.
 */
export function insertDigitAtCaret(
  formatted: string,
  digit: string,
  caretIndex: number,
): { value: string; caretIndex: number } {
  const digitsOnly = unformatCardNumber(formatted);
  const newDigits = digitsOnly.slice(0, caretIndex) + digit + digitsOnly.slice(caretIndex);
  const newFormatted = formatCardNumber(newDigits);

  // Compute new caret index
  let newCaret = caretIndex + 1;
  let spacesBefore = 0;
  for (let i = 0; i < newDigits.length && spacesBefore < newCaret; i++) {
    if (newDigits[i] === ' ') spacesBefore++;
  }
  newCaret = caretIndex + 1 + spacesBefore;
  return { value: newFormatted, caretIndex: newCaret };
}

/**
 * Backspace handling: remove digit before caret, preserving formatting.
 */
export function backspaceAtCaret(
  formatted: string,
  caretIndex: number,
): { value: string; caretIndex: number } {
  const digitsOnly = unformatCardNumber(formatted);
  if (caretIndex <= 0 || digitsOnly.length === 0) {
    return { value: formatted, caretIndex: 0 };
  }
  const newDigits = digitsOnly.slice(0, caretIndex - 1) + digitsOnly.slice(caretIndex);
  const newFormatted = formatCardNumber(newDigits);

  let newCaret = caretIndex - 1;
  let spacesBefore = 0;
  for (let i = 0; i < newDigits.length && i < newCaret; i++) {
    if (newDigits[i] === ' ') spacesBefore++;
  }
  newCaret = caretIndex - 1 + spacesBefore;
  return { value: newFormatted, caretIndex: Math.max(0, newCaret) };
}
