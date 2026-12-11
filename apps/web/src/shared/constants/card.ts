/**
 * Constantes centralizadas de tarjetas de crédito (Wompi/MD3).
 * Single source of truth: visaRegex, mastercardRegex y getCardType.
 * Otros módulos deben importar de aquí, no duplicar regex.
 */

export const visaRegex = /^4[0-9]{12}(?:[0-9]{3})?$/;
export const mastercardRegex = /^(?:5[1-5][0-9]{2}|222[1-9]|22[3-9][0-9]|2[3-6][0-9]{2}|27[01][0-9]|2720)[0-9]{12}$/;

export type CardType = 'visa' | 'mastercard' | 'unknown';

/**
 * Detecta el tipo de tarjeta a partir del número.
 * Usa los regex centralizados (visaRegex / mastercardRegex).
 */
export function getCardType(number: string): CardType {
  const digits = number.replace(/\D/g, '');
  if (visaRegex.test(digits)) return 'visa';
  if (mastercardRegex.test(digits)) return 'mastercard';
  return 'unknown';
}

/**
 * Icono de marca de tarjeta para mostrar en el formulario.
 */
export function getCardIcon(cardType: CardType): string {
  if (cardType === 'visa') return 'credit_card';
  if (cardType === 'mastercard') return 'credit_card';
  return 'credit_card';
}

/**
 * Formatea el número con espacios cada 4 dígitos.
 */
export function formatCardInput(value: string): string {
  const digits = value.replace(/\D/g, '').slice(0, 16);
  const groups: string[] = [];
  for (let i = 0; i < digits.length; i += 4) {
    groups.push(digits.slice(i, i + 4));
  }
  return groups.join(' ');
}

/**
 * Extrae solo dígitos de un valor de formulario.
 */
export function onlyDigits(value: string): string {
  return value.replace(/\D/g, '');
}
