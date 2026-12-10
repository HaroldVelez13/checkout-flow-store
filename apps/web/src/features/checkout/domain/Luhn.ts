/**
 * Luhn algorithm implementation for credit card validation.
 *
 * The Luhn algorithm (modulus 10) is a simple checksum formula used to validate
 * credit card numbers, IMEI numbers, and other identification numbers.
 *
 * Steps:
 * 1. Starting from the rightmost digit (the check digit) and moving left,
 *    double every second digit.
 * 2. If doubling results in a number > 9, subtract 9 (or add the digits together).
 * 3. Sum all digits.
 * 4. If the total modulo 10 is 0, the number is valid.
 */
export function luhnValidate(cardNumber: string): boolean {
  // Remove spaces and dashes
  const cleaned = cardNumber.replace(/[\s-]/g, '');

  if (!/^\d+$/.test(cleaned)) {
    return false;
  }

  if (cleaned.length < 13 || cleaned.length > 19) {
    return false;
  }

  let sum = 0;
  let alternate = false;

  // Process from right to left
  for (let i = cleaned.length - 1; i >= 0; i--) {
    let digit = parseInt(cleaned.charAt(i), 10);

    if (alternate) {
      digit *= 2;
      if (digit > 9) {
        digit -= 9;
      }
    }

    sum += digit;
    alternate = !alternate;
  }

  return sum % 10 === 0;
}
