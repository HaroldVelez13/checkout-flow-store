import { detectCardNetwork, getCardIcon, visaRegex, mastercardRegex } from '../utils/card-detection';

describe('Card detection', () => {
  describe('visaRegex', () => {
    it('should match Visa cards starting with 4 (13 digits)', () => {
      expect(visaRegex.test('4111111111111')).toBe(true);
    });

    it('should match Visa cards starting with 4 (16 digits)', () => {
      expect(visaRegex.test('4111111111111111')).toBe(true);
    });

    it('should not match non-Visa cards', () => {
      expect(visaRegex.test('5111111111111111')).toBe(false);
    });
  });

  describe('mastercardRegex', () => {
    it('should match Mastercard starting with 51-55', () => {
      expect(mastercardRegex.test('5111111111111111')).toBe(true);
      expect(mastercardRegex.test('5511111111111111')).toBe(true);
    });

    it('should match Mastercard starting with 2221-2720', () => {
      expect(mastercardRegex.test('2221000000000000')).toBe(true);
      expect(mastercardRegex.test('2720000000000000')).toBe(true);
    });

    it('should not match non-Mastercard cards', () => {
      expect(mastercardRegex.test('4111111111111111')).toBe(false);
    });
  });

  describe('detectCardNetwork', () => {
    it('should detect Visa', () => {
      expect(detectCardNetwork('4111111111111111')).toBe('visa');
    });

    it('should detect Mastercard', () => {
      expect(detectCardNetwork('5111111111111111')).toBe('mastercard');
    });

    it('should return unknown for invalid cards', () => {
      expect(detectCardNetwork('1234567890123456')).toBe('unknown');
    });

    it('should handle spaces', () => {
      expect(detectCardNetwork('4111 1111 1111 1111')).toBe('visa');
    });
  });

  describe('getCardIcon', () => {
    it('should return visa icon for visa network', () => {
      expect(getCardIcon('visa')).toBe('visa');
    });

    it('should return mastercard icon for mastercard network', () => {
      expect(getCardIcon('mastercard')).toBe('mastercard');
    });

    it('should return credit-card icon for unknown network', () => {
      expect(getCardIcon('unknown')).toBe('credit-card');
    });
  });
});
