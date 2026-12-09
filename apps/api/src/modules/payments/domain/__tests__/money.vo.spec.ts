import { err, ok } from 'neverthrow';
import { Money, Stock } from '../product.js';

describe('Money value object', () => {
  it('should create money from a valid amount string', () => {
    const result = Money.create('1000', 'USD');
    expect(result.isOk()).toBe(true);
    if (result.isOk()) {
      expect(result.value.amount).toBe('1000');
      expect(result.value.currency).toBe('USD');
    }
  });

  it('should reject a non-integer amount', () => {
    const result = Money.create('abc', 'USD');
    expect(result.isErr()).toBe(true);
    if (result.isErr()) {
      expect(result.error).toBeInstanceOf(Error);
    }
  });

  it('should reject zero or negative amount', () => {
    const zero = Money.create('0', 'USD');
    expect(zero.isErr()).toBe(true);
    if (zero.isErr()) {
      expect(zero.error.kind).toBe('invalid_amount');
    }

    const negative = Money.create('-100', 'USD');
    expect(negative.isErr()).toBe(true);
    if (negative.isErr()) {
      expect(negative.error.kind).toBe('invalid_amount');
    }
  });
});

describe('Stock value object', () => {
  it('should create stock from a valid non-negative integer', () => {
    const result = Stock.create(10);
    expect(result.isOk()).toBe(true);
    if (result.isOk()) {
      expect(result.value.value).toBe(10);
    }
  });

  it('should reject negative stock', () => {
    const result = Stock.create(-1);
    expect(result.isErr()).toBe(true);
  });
});
