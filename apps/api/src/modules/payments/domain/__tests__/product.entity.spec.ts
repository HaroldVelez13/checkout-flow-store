import { err, ok, Result } from 'neverthrow';
import { Money } from '../value-objects/money.vo.js';
import { Stock } from '../value-objects/stock.vo.js';
import { Product } from '../entities/product.entity.js';

function unwrap<T>(result: Result<T, Error>): T {
  if (result.isErr()) throw new Error(`Expected Ok, got Err: ${result.error.message}`);
  return result.value;
}

function validProps() {
  const moneyResult = Money.create('1000', 'USD');
  const stockResult = Stock.create(10, 0);
  if (moneyResult.isErr() || stockResult.isErr()) throw new Error('Setup failed');
  return {
    name: 'Test Product',
    description: 'Test description',
    category: 'Test category',
    imageUrl: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab',
    price: moneyResult.value,
    stock: stockResult.value,
  };
}

describe('Product entity', () => {
  it('should create a product from valid props', () => {
    const { name, description, category, imageUrl, price, stock } = validProps();
    const result = Product.create({ name, description, category, imageUrl, price, stock });
    expect(result.isOk()).toBe(true);
    if (result.isOk()) {
      expect(result.value.name).toBe(name);
      expect(result.value.price.amount).toBe('1000');
      expect(result.value.stock.value).toBe(10);
      expect(result.value.version).toBe(1);
      expect(result.value.id).toBeDefined();
    }
  });

  it('should reject a product with an empty name', () => {
    const { description, category, imageUrl, price, stock } = validProps();
    const result = Product.create({ name: '', description, category, imageUrl, price, stock });
    expect(result.isErr()).toBe(true);
    if (result.isErr()) {
      expect((result.error as unknown as { kind: string }).kind).toBe('invalid_name');
    }
  });

  it('should report canReserve true when enough stock', () => {
    const { description, category, imageUrl, price, stock } = validProps();
    const result = Product.create({ name: 'Test', description, category, imageUrl, price: unwrap(Money.create('100', 'USD')), stock });
    if (!result.isOk()) throw new Error('Setup failed');
    const product = result.value;
    expect(product.canReserve(5)).toBe(true);
    expect(product.canReserve(10)).toBe(true);
    expect(product.canReserve(11)).toBe(false);
  });

  it('should reserve stock, reducing available and increasing reserved', () => {
    const { description, category, imageUrl, price, stock } = validProps();
    const result = Product.create({ name: 'Test', description, category, imageUrl, price: unwrap(Money.create('100', 'USD')), stock });
    if (!result.isOk()) throw new Error('Setup failed');
    const product = result.value;

    const reserveResult = product.reserve(3);
    expect(reserveResult.isOk()).toBe(true);
    expect(product.stock.value).toBe(7);
    expect(product.stock.reservedStock).toBe(3);
  });

  it('should reject reserve when insufficient stock', () => {
    const { description, category, imageUrl, price, stock } = validProps();
    const result = Product.create({ name: 'Test', description, category, imageUrl, price: unwrap(Money.create('100', 'USD')), stock });
    if (!result.isOk()) throw new Error('Setup failed');
    const product = result.value;

    expect(product.reserve(11).isErr()).toBe(true);
    expect(product.stock.value).toBe(10);
    expect(product.stock.reservedStock).toBe(0);
  });

  it('should release reserved stock', () => {
    const { description, category, imageUrl, price, stock } = validProps();
    const result = Product.create({ name: 'Test', description, category, imageUrl, price: unwrap(Money.create('100', 'USD')), stock });
    if (!result.isOk()) throw new Error('Setup failed');
    const product = result.value;

    product.reserve(3);
    const releaseResult = product.release(2);
    expect(releaseResult.isOk()).toBe(true);
    expect(product.stock.value).toBe(9);
    expect(product.stock.reservedStock).toBe(1);
  });

  it('should reject release when exceeding reserved stock', () => {
    const { description, category, imageUrl, price, stock } = validProps();
    const result = Product.create({ name: 'Test', description, category, imageUrl, price: unwrap(Money.create('100', 'USD')), stock });
    if (!result.isOk()) throw new Error('Setup failed');
    const product = result.value;

    expect(product.release(1).isErr()).toBe(true);
  });

  it('should confirm reserved stock', () => {
    const { description, category, imageUrl, price, stock } = validProps();
    const result = Product.create({ name: 'Test', description, category, imageUrl, price: unwrap(Money.create('100', 'USD')), stock });
    if (!result.isOk()) throw new Error('Setup failed');
    const product = result.value;

    product.reserve(3);
    const confirmResult = product.confirm(2);
    expect(confirmResult.isOk()).toBe(true);
    expect(product.stock.value).toBe(5);
    expect(product.stock.reservedStock).toBe(1);
  });

  it('should reject confirm when exceeding reserved stock', () => {
    const { description, category, imageUrl, price, stock } = validProps();
    const result = Product.create({ name: 'Test', description, category, imageUrl, price: unwrap(Money.create('100', 'USD')), stock });
    if (!result.isOk()) throw new Error('Setup failed');
    const product = result.value;

    expect(product.confirm(1).isErr()).toBe(true);
  });

  it('should detect low stock when value is at or below threshold', () => {
    const { description, category, imageUrl, price, stock } = validProps();
    const result = Product.create({ name: 'Test', description, category, imageUrl, price: unwrap(Money.create('100', 'USD')), stock });
    if (!result.isOk()) throw new Error('Setup failed');
    const product = result.value;

    expect(product.isLowStock(10)).toBe(true);
    expect(product.isLowStock(5)).toBe(false);
    expect(product.isLowStock(0)).toBe(false);
  });

  it('should be immutable from outside - reserve returns Result<void>', () => {
    const { description, category, imageUrl, price, stock } = validProps();
    const result = Product.create({ name: 'Test', description, category, imageUrl, price: unwrap(Money.create('100', 'USD')), stock });
    if (!result.isOk()) throw new Error('Setup failed');
    const product = result.value;

    const reserveResult = product.reserve(3);
    expect(reserveResult.isOk()).toBe(true);
  });
});
