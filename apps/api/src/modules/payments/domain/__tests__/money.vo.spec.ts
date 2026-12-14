import { err, ok, Result } from 'neverthrow';
import { Money } from '../value-objects/money.vo.js';
import { Stock } from '../value-objects/stock.vo.js';

function unwrap<T>(result: Result<T, Error>): T {
  if (result.isErr()) throw new Error(`Expected Ok, got Err: ${result.error.message}`);
  return result.value;
}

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
      expect((zero.error as { kind: string }).kind).toBe('invalid_amount');
    }

    const negative = Money.create('-100', 'USD');
    expect(negative.isErr()).toBe(true);
    if (negative.isErr()) {
      expect((negative.error as { kind: string }).kind).toBe('invalid_amount');
    }
  });

  it('should add two money objects with the same currency', () => {
    const m1 = unwrap(Money.create('1000', 'USD'));
    const m2 = unwrap(Money.create('500', 'USD'));
    const result = m1.add(m2);
    expect(result.isOk()).toBe(true);
    if (result.isOk()) {
      expect(result.value.amount).toBe('1500');
    }
  });

  it('should reject adding money with different currencies', () => {
    const m1 = unwrap(Money.create('1000', 'USD'));
    const m2 = unwrap(Money.create('500', 'COP'));
    const result = m1.add(m2);
    expect(result.isErr()).toBe(true);
  });

  it('should subtract two money objects with the same currency', () => {
    const m1 = unwrap(Money.create('1000', 'USD'));
    const m2 = unwrap(Money.create('300', 'USD'));
    const result = m1.subtract(m2);
    expect(result.isOk()).toBe(true);
    if (result.isOk()) {
      expect(result.value.amount).toBe('700');
    }
  });

  it('should reject subtracting more than available', () => {
    const m1 = unwrap(Money.create('100', 'USD'));
    const m2 = unwrap(Money.create('500', 'USD'));
    const result = m1.subtract(m2);
    expect(result.isErr()).toBe(true);
  });

  it('should multiply money by a positive integer factor', () => {
    const m = unwrap(Money.create('1000', 'USD'));
    const result = m.multiply(3);
    expect(result.isOk()).toBe(true);
    if (result.isOk()) {
      expect(result.value.amount).toBe('3000');
    }
  });

  it('should reject multiplying by non-positive factor', () => {
    const m = unwrap(Money.create('1000', 'USD'));
    expect(m.multiply(0).isErr()).toBe(true);
    expect(m.multiply(-1).isErr()).toBe(true);
    expect(m.multiply(1.5).isErr()).toBe(true);
  });

  it('should detect zero amount', () => {
    // Money.create requires > 0, so isZero is a utility check on the value
    const m = unwrap(Money.create('1000', 'USD'));
    expect(m.isZero()).toBe(false);
    expect(m.isPositive()).toBe(true);
  });

  it('should default currency to COP when not specified', () => {
    const result = Money.create('1000');
    expect(result.isOk()).toBe(true);
    if (result.isOk()) {
      expect(result.value.currency).toBe('COP');
    }
  });

  it('should reject amount exceeding max safe integer', () => {
    const result = Money.create(String(BigInt(Number.MAX_SAFE_INTEGER) + 1n), 'USD');
    expect(result.isErr()).toBe(true);
    if (result.isErr()) {
      expect((result.error as { kind: string }).kind).toBe('invalid_amount');
    }
  });

  it('should reject subtracting money with different currencies', () => {
    const m1 = unwrap(Money.create('1000', 'USD'));
    const m2 = unwrap(Money.create('500', 'COP'));
    const result = m1.subtract(m2);
    expect(result.isErr()).toBe(true);
  });

  it('should keep currency consistent across operations', () => {
    const m1 = unwrap(Money.create('1000', 'COP'));
    const m2 = unwrap(Money.create('500', 'COP'));
    const added = unwrap(m1.add(m2));
    expect(added.currency).toBe('COP');
    const multiplied = unwrap(m1.multiply(2));
    expect(multiplied.currency).toBe('COP');
  });
});

describe('Stock value object', () => {
  it('should create stock from valid non-negative integers', () => {
    const result = Stock.create(10, 2);
    expect(result.isOk()).toBe(true);
    if (result.isOk()) {
      expect(result.value.value).toBe(10);
      expect(result.value.reservedStock).toBe(2);
    }
  });

  it('should reject negative stock', () => {
    const result = Stock.create(-1, 0);
    expect(result.isErr()).toBe(true);
  });

  it('should reject negative reserved stock', () => {
    const result = Stock.create(10, -1);
    expect(result.isErr()).toBe(true);
  });

  it('should report canReserve true when enough stock', () => {
    const stock = unwrap(Stock.create(10, 2));
    expect(stock.canReserve(5)).toBe(true);
    expect(stock.canReserve(10)).toBe(true);
  });

  it('should report canReserve false when not enough stock', () => {
    const stock = unwrap(Stock.create(10, 2));
    expect(stock.canReserve(11)).toBe(false);
    expect(stock.canReserve(-1)).toBe(false);
  });

  it('should reserve stock, reducing available and increasing reserved', () => {
    const stock = unwrap(Stock.create(10, 2));
    const result = stock.reserve(3);
    expect(result.isOk()).toBe(true);
    if (result.isOk()) {
      expect(result.value.value).toBe(7);
      expect(result.value.reservedStock).toBe(5);
    }
  });

  it('should reject reserve when insufficient stock', () => {
    const stock = unwrap(Stock.create(10, 2));
    expect(stock.reserve(11).isErr()).toBe(true);
  });

  it('should release reserved stock, increasing available and reducing reserved', () => {
    const stock = unwrap(Stock.create(10, 5));
    const result = stock.release(3);
    expect(result.isOk()).toBe(true);
    if (result.isOk()) {
      expect(result.value.value).toBe(13);
      expect(result.value.reservedStock).toBe(2);
    }
  });

  it('should reject release when exceeding reserved stock', () => {
    const stock = unwrap(Stock.create(10, 2));
    expect(stock.release(3).isErr()).toBe(true);
  });

  it('should confirm reserved stock, reducing both available and reserved', () => {
    const stock = unwrap(Stock.create(10, 5));
    const result = stock.confirm(3);
    expect(result.isOk()).toBe(true);
    if (result.isOk()) {
      expect(result.value.value).toBe(7);
      expect(result.value.reservedStock).toBe(2);
    }
  });

  it('should reject confirm when exceeding reserved stock', () => {
    const stock = unwrap(Stock.create(10, 2));
    expect(stock.confirm(3).isErr()).toBe(true);
  });

  it('should detect low stock when value is at or below threshold', () => {
    const stock = unwrap(Stock.create(5, 0));
    expect(stock.isLowStock(5)).toBe(true);
    expect(stock.isLowStock(10)).toBe(true);
    expect(stock.isLowStock(4)).toBe(false);
  });

  it('should be immutable - reserve returns a new instance', () => {
    const stock = unwrap(Stock.create(10, 2));
    const reserved = unwrap(stock.reserve(3));
    expect(stock.value).toBe(10);
    expect(stock.reservedStock).toBe(2);
    expect(reserved.value).toBe(7);
    expect(reserved.reservedStock).toBe(5);
  });
});
