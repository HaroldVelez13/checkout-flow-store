/**
 * Card validation - pure validation helpers.
 * All card brand detection delegates to card-brand.ts (single source of truth).
 */

import {
  detectBrand as detectBrandFromCentral,
  formatCardNumber as formatCardNumberFromCentral,
  unformatCardNumber as unformatCardNumberFromCentral,
  type Brand,
} from './card-brand.js';

/**
 * Validate Luhn checksum for a card number.
 */
export function luhnValidate(cardNumber: string): boolean {
  const cleaned = cardNumber.replace(/[\s-]/g, '');
  if (!/^\d+$/.test(cleaned)) return false;
  if (cleaned.length < 13 || cleaned.length > 19) return false;

  let sum = 0;
  let alternate = false;
  for (let i = cleaned.length - 1; i >= 0; i--) {
    let digit = parseInt(cleaned.charAt(i), 10);
    if (alternate) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }
    sum += digit;
    alternate = !alternate;
  }
  return sum % 10 === 0;
}

/**
 * Pure predicate: is the card number structurally valid (Luhn + length)?
 */
export function isCardNumberValid(cardNumber: string): boolean {
  const digits = cardNumber.replace(/\D/g, '');
  return digits.length >= 13 && luhnValidate(digits);
}

/**
 * Pure predicate: is expiry month/year valid?
 */
export function isExpiryValid(expMonth: string, expYear: string): boolean {
  return (
    expMonth.length === 2 &&
    expYear.length === 2 &&
    !isNaN(parseInt(expMonth, 10)) &&
    !isNaN(parseInt(expYear, 10))
  );
}

/**
 * Pure predicate: is CVC valid?
 */
export function isCvcValid(cvc: string): boolean {
  return cvc.length >= 3 && /^\d+$/.test(cvc);
}

/**
 * Pure predicate: is card holder name valid?
 */
export function isHolderValid(cardHolder: string): boolean {
  return cardHolder.trim().length >= 2;
}

/**
 * Pure predicate: is customer name valid?
 */
export function isCustomerNameValid(customerName: string): boolean {
  return customerName.trim().length >= 2;
}

/**
 * Pure predicate: is address line 1 valid?
 */
export function isAddressValid(addressLine1: string): boolean {
  return addressLine1.trim().length >= 3;
}

/**
 * Pure predicate: is city valid?
 */
export function isCityValid(city: string): boolean {
  return city.trim().length >= 2;
}

/**
 * Pure predicate: is phone number valid?
 */
export function isPhoneValid(phoneNumber: string): boolean {
  return phoneNumber.replace(/\D/g, '').length >= 7;
}

/**
 * Detect card brand from number (delegates to card-brand.ts).
 */
export function detectCardBrand(number: string): Brand {
  return detectBrandFromCentral(number);
}

/**
 * Format card number with spaces (delegates to card-brand.ts).
 */
export function formatCardNumber(number: string): string {
  return formatCardNumberFromCentral(number);
}

/**
 * Remove non-digits from card number (delegates to card-brand.ts).
 */
export function unformatCardNumber(value: string): string {
  return unformatCardNumberFromCentral(value);
}
