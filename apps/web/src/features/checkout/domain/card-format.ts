/**
 * Card number formatting utilities.
 * Formats card numbers as user types: 4-4-4-4 pattern (or 4-6-5 for Amex),
 * preserves caret position when editing in the middle, rejects non-digits.
 */

export type CardBrand = 'visa' | 'mastercard' | 'amex' | 'unknown';

export const visaRegex = /^4[0-9]{12}(?:[0-9]{3})?$/;
export const mastercardRegex =
  /^(?:5[1-5][0-9]{2}|222[1-9]|22[3-9][0-9]|2[3-6][0-9]{2}|27[01][0-9]|2720)[0-9]{12}$/;
export const amexRegex = /^3[47][0-9]{13}$/;

export function detectCardBrand(cardNumber: string): CardBrand {
  const cleaned = cardNumber.replace(/\D/g, '');
  if (amexRegex.test(cleaned)) return 'amex';
  if (visaRegex.test(cleaned)) return 'visa';
  if (mastercardRegex.test(cleaned)) return 'mastercard';
  return 'unknown';
}

export function formatCardNumber(value: string): string {
  const digits = value.replace(/\D/g, '');

  if (digits.startsWith('34') || digits.startsWith('37')) {
    // Amex: 4-6-5
    const groups: string[] = [];
    let i = 0;
    groups.push(digits.slice(0, 4));
    i += 4;
    groups.push(digits.slice(i, i + 6));
    i += 6;
    groups.push(digits.slice(i, i + 5));
    return groups.filter(Boolean).join(' ');
  }

  // Standard: 4-4-4-4
  const groups: string[] = [];
  for (let i = 0; i < digits.length; i += 4) {
    groups.push(digits.slice(i, i + 4));
  }
  return groups.join(' ');
}

export function unformatCardNumber(value: string): string {
  return value.replace(/\D/g, '');
}

export function getCardBrandIcon(brand: CardBrand): string {
  switch (brand) {
    case 'visa':
      return 'credit_card';
    case 'mastercard':
      return 'credit_card';
    case 'amex':
      return 'credit_card';
    default:
      return 'credit_card';
  }
}

/**
 * Calculate caret-aware insertion when user types a digit in the middle.
 * Given the current formatted value, new digit, and caret position,
 * returns the new formatted value and the adjusted caret position.
 */
export function insertDigitAtCaret(
  formatted: string,
  digit: string,
  caretIndex: number,
): { value: string; caretIndex: number } {
  const digitsOnly = unformatCardNumber(formatted);
  const newDigits = digitsOnly.slice(0, caretIndex) + digit + digitsOnly.slice(caretIndex);
  const newFormatted = formatCardNumber(newDigits);

  // Compute new caret index: count digits + spaces before old caret
  let newCaret = caretIndex + 1;
  // Adjust for spaces inserted before the new caret position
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
  // New caret is one less (we removed a digit), plus spaces before it
  let newCaret = caretIndex - 1;
  let spacesBefore = 0;
  for (let i = 0; i < newDigits.length && i < newCaret; i++) {
    if (newDigits[i] === ' ') spacesBefore++;
  }
  newCaret = caretIndex - 1 + spacesBefore;
  return { value: newFormatted, caretIndex: Math.max(0, newCaret) };
}
