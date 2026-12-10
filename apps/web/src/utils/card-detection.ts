/**
 * Card network detection based on card number prefixes.
 *
 * Visa: starts with 4, length 13 or 16
 * Mastercard: starts with 51-55 or 2221-2720, length 16
 */
export const visaRegex = /^4[0-9]{12}(?:[0-9]{3})?$/;
export const mastercardRegex =
  /^(?:5[1-5][0-9]{2}|222[1-9]|22[3-9][0-9]|2[3-6][0-9]{2}|27[01][0-9]|2720)[0-9]{12}$/;

export type CardNetwork = 'visa' | 'mastercard' | 'unknown';

export function detectCardNetwork(cardNumber: string): CardNetwork {
  const cleaned = cardNumber.replace(/[\s-]/g, '');

  if (visaRegex.test(cleaned)) {
    return 'visa';
  }

  if (mastercardRegex.test(cleaned)) {
    return 'mastercard';
  }

  return 'unknown';
}

export function getCardIcon(network: CardNetwork): string {
  switch (network) {
    case 'visa':
      return 'visa';
    case 'mastercard':
      return 'mastercard';
    default:
      return 'credit-card';
  }
}
