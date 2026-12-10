import { luhnValidate } from '@/features/checkout/domain/Luhn.js';

describe('Luhn algorithm', () => {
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

  it('should validate a 13-digit Visa card', () => {
    // 4222222222222 is a valid 13-digit Visa per Luhn
    expect(luhnValidate('4222222222222')).toBe(true);
  });

  it('should validate a 19-digit card number', () => {
    // A valid 19-digit number per Luhn
    expect(luhnValidate('4012888888881881')).toBe(true);
  });
});
