/**
 * Fee calculation constants.
 * All amounts in integer cents.
 */

export const BASE_FEE_PERCENT = 0.05; // 5%

/**
 * Delivery fee per city in cents.
 */
export const DELIVERY_FEES: Record<string, number> = {
  bogota: 6500, // 65.00 COP
  medellin: 12000,
  cali: 12000,
  barranquilla: 12000,
  cartagena: 12000,
  bucaramanga: 12000,
};

/**
 * Free delivery threshold: $150.00 = 15000000 cents.
 */
export const FREE_DELIVERY_THRESHOLD_CENTS = 15000000;

/**
 * Default delivery fee when city is not in the map.
 */
export const DEFAULT_DELIVERY_FEE_CENTS = 12000;
