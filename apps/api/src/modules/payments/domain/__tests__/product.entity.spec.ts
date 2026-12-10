import { Money } from '../value-objects/money.vo.js';
import { Stock } from '../value-objects/stock.vo.js';
import { Product } from '../product.js';

function validProps() {
  const moneyResult = Money.create('1000', 'USD');
  const stockResult = Stock.create(10, 0);
  expect(moneyResult.isOk()).toBe(true);
  expect(stockResult.isOk()).toBe(true);
  return {
    name: 'Test Product',
    price: moneyResult.isOk() ? moneyResult.value : undefined,
    stock: stockResult.isOk() ? stockResult.value : undefined,
  };
}

describe('Product entity', () => {
  it('should create a product from valid props', () => {
    const { name, price, stock } = validProps();
    const result = Product.create({ name, price, stock });
    expect(result.isOk()).toBe(true);
    if (result.isOk()) {
      expect(result.value.name).toBe(name);
      expect(result.value.price.amount).toBe('1000');
      expect(result.value.stock.value).toBe(10);
      expect(result.value.version).toBe(0);
      expect(result.value.id).toBeDefined();
    }
  });

  it('should reject a product with an empty name', () => {
    const { price, stock } = validProps();
    const result = Product.create({ name: '', price, stock });
    expect(result.isErr()).toBe(true);
    if (result.isErr()) {
      expect(result.error.kind).toBe('invalid_name');
    }
  });
});
