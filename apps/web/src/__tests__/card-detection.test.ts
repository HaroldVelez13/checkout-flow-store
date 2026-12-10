import {
  detectBrand,
  formatCardNumber,
  unformatCardNumber,
} from '@/features/checkout/domain/card-brand.js';

describe('Card brand detection', () => {
  describe('detectBrand', () => {
    it('should detect Visa cards starting with 4', () => {
      expect(detectBrand('4111111111111111')).toBe('visa');
    });

    it('should detect Mastercard starting with 51-55', () => {
      expect(detectBrand('5111111111111111')).toBe('mastercard');
      expect(detectBrand('5511111111111111')).toBe('mastercard');
    });

    it('should detect Mastercard starting with 2221-2720', () => {
      expect(detectBrand('2221000000000000')).toBe('mastercard');
      expect(detectBrand('2720000000000000')).toBe('mastercard');
    });

    it('should detect Amex starting with 34 or 37', () => {
      expect(detectBrand('341111111111111')).toBe('amex');
      expect(detectBrand('371111111111111')).toBe('amex');
    });

    it('should return unknown for invalid cards', () => {
      expect(detectBrand('1234567890123456')).toBe('unknown');
    });

    it('should handle spaces', () => {
      expect(detectBrand('4111 1111 1111 1111')).toBe('visa');
    });
  });

  describe('formatCardNumber', () => {
    it('should format Visa as 4-4-4-4', () => {
      expect(formatCardNumber('4111111111111111')).toBe('4111 1111 1111 1111');
    });

    it('should format Amex as 4-6-5', () => {
      expect(formatCardNumber('341111111111111')).toBe('3411 111111 11111');
    });
  });

  describe('unformatCardNumber', () => {
    it('should remove spaces and dashes', () => {
      expect(unformatCardNumber('4111 1111 1111 1111')).toBe('4111111111111111');
      expect(unformatCardNumber('4111-1111-1111-1111')).toBe('4111111111111111');
    });
  });
});
