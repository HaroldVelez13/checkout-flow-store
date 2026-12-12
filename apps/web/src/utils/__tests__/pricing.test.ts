import {
  calculateBaseFee,
  calculateDeliveryFee,
  calculateTotal,
  calculateWompiFee,
  formatMoneyCents,
} from '@/utils/pricing.js';

describe('Pricing util', () => {
  describe('calculateBaseFee', () => {
    it('should calculate 5% base fee on product amount', () => {
      expect(calculateBaseFee(500000)).toBe(25000);
    });

    it('should calculate 5% base fee on small amount', () => {
      expect(calculateBaseFee(100000)).toBe(5000);
    });

    it('should return 0 for zero amount', () => {
      expect(calculateBaseFee(0)).toBe(0);
    });
  });

  describe('calculateWompiFee', () => {
    it('should calculate 1.5% Wompi fee on product amount', () => {
      expect(calculateWompiFee(500000)).toBe(7500); // 500000 * 0.015 = 7500
    });

    it('should calculate 1.5% Wompi fee on small amount', () => {
      expect(calculateWompiFee(100000)).toBe(1500); // 100000 * 0.015 = 1500
    });

    it('should return 0 for zero amount', () => {
      expect(calculateWompiFee(0)).toBe(0);
    });
  });

  describe('calculateDeliveryFee', () => {
    it('should return Bogota delivery fee (6500 cents)', () => {
      expect(calculateDeliveryFee(500000, 'bogota')).toBe(6500);
    });

    it('should return default delivery fee for other cities (12000 cents)', () => {
      expect(calculateDeliveryFee(500000, 'medellin')).toBe(12000);
      expect(calculateDeliveryFee(500000, 'cali')).toBe(12000);
      expect(calculateDeliveryFee(500000, 'unknown-city')).toBe(12000);
    });

    it('should return free delivery when amount exceeds threshold', () => {
      expect(calculateDeliveryFee(15000000, 'bogota')).toBe(0);
      expect(calculateDeliveryFee(15000001, 'medellin')).toBe(0);
    });
  });

  describe('calculateTotal', () => {
    it('should sum product + base fee + delivery fee + wompi fee', () => {
      const product = 500000;
      const base = calculateBaseFee(product); // 25000
      const delivery = calculateDeliveryFee(product, 'bogota'); // 6500
      const wompi = calculateWompiFee(product); // 7500
      expect(calculateTotal(product, base, delivery, wompi)).toBe(
        539000, // 500000 + 25000 + 6500 + 7500
      );
    });

    it('should calculate total with free delivery', () => {
      const product = 15000000;
      const base = calculateBaseFee(product); // 750000
      const delivery = 0;
      const wompi = calculateWompiFee(product); // 225000
      expect(calculateTotal(product, base, delivery, wompi)).toBe(
        15975000, // 15000000 + 750000 + 0 + 225000
      );
    });
  });

  describe('formatMoneyCents', () => {
    it('should format cents as currency string', () => {
      const formatted = formatMoneyCents(500000);
      expect(formatted).toMatch(/\d/);
      expect(formatted.length).toBeGreaterThan(0);
    });

    it('should format small amounts', () => {
      const formatted = formatMoneyCents(25000);
      expect(formatted).toMatch(/\d/);
    });

    it('should format zero', () => {
      expect(formatMoneyCents(0)).toContain('0');
    });
  });
});
