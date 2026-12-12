import {
  isValidEmail,
  isValidPhone,
  isValidAddress,
  luhnValidate,
  detectBrand,
} from '@/utils/validators.js';

describe('Validators util', () => {
  describe('isValidEmail', () => {
    it('should accept valid email', () => {
      expect(isValidEmail('juan@prueba.co')).toBe(true);
      expect(isValidEmail('cliente@wara.co')).toBe(true);
    });

    it('should reject invalid email', () => {
      expect(isValidEmail('not-an-email')).toBe(false);
      expect(isValidEmail('')).toBe(false);
      expect(isValidEmail('missing@dot')).toBe(false);
    });
  });

  describe('isValidPhone', () => {
    it('should accept 10-digit Colombian phone', () => {
      expect(isValidPhone('3001234567')).toBe(true);
      expect(isValidPhone('3109876543')).toBe(true);
    });

    it('should reject non-10-digit phone', () => {
      expect(isValidPhone('300123456')).toBe(false); // 9 digits
      expect(isValidPhone('30012345678')).toBe(false); // 11 digits
      expect(isValidPhone('abc1234567')).toBe(false); // non-numeric
      expect(isValidPhone('')).toBe(false);
    });
  });

  describe('isValidAddress', () => {
    it('should accept address with minimum length', () => {
      expect(isValidAddress('Calle 85 #12-34 Apto 201')).toBe(true);
      expect(isValidAddress('Calle 123 #45-67')).toBe(true);
    });

    it('should reject short address', () => {
      expect(isValidAddress('Calle 1')).toBe(false);
      expect(isValidAddress('')).toBe(false);
      expect(isValidAddress('   ')).toBe(false);
    });

    it('should respect custom minLength', () => {
      expect(isValidAddress('Calle 1', 20)).toBe(false);
      expect(isValidAddress('Calle 85 #12-34 Apto 201', 20)).toBe(true);
    });
  });

  describe('luhnValidate', () => {
    it('should validate a known valid Visa card number', () => {
      expect(luhnValidate('4111111111111111')).toBe(true);
    });

    it('should validate a known valid card number', () => {
      expect(luhnValidate('4532015112830366')).toBe(true);
    });

    it('should reject an invalid card number', () => {
      expect(luhnValidate('4111111111111112')).toBe(false);
    });

    it('should reject non-numeric input', () => {
      expect(luhnValidate('abcd')).toBe(false);
    });

    it('should reject empty string', () => {
      expect(luhnValidate('')).toBe(false);
    });

    it('should handle spaces and dashes', () => {
      expect(luhnValidate('4111 1111 1111 1111')).toBe(true);
      expect(luhnValidate('4111-1111-1111-1111')).toBe(true);
    });
  });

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
});
