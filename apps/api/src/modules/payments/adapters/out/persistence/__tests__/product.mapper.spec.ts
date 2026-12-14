import { ProductMapper } from '../product.mapper.js';
import { ProductOrm } from '../product.orm-entity.js';
import { Product } from '../../../../domain/product.js';
import { Money } from '../../../../domain/value-objects/money.vo.js';
import { Stock } from '../../../../domain/value-objects/stock.vo.js';

describe('ProductMapper', () => {
  describe('toDomain', () => {
    it('should map a valid ORM entity to a Product domain entity', () => {
      const orm = new ProductOrm();
      orm.id = 'prod-123';
      orm.name = 'Test Product';
      orm.price = 10000;
      orm.stock = 50;
      orm.reservedStock = 0;
      orm.version = 1;

      const result = ProductMapper.toDomain(orm);

      expect(result.isOk()).toBe(true);
      if (result.isOk()) {
        expect(result.value.id).toBe('prod-123');
        expect(result.value.name).toBe('Test Product');
        expect(result.value.price.amount).toBe('10000');
        expect(result.value.stock.value).toBe(50);
        expect(result.value.version).toBe(1);
      }
    });

    it('should return err when price is invalid', () => {
      const orm = new ProductOrm();
      orm.id = 'prod-123';
      orm.name = 'Test Product';
      orm.price = 10000;
      orm.stock = 50;
      orm.reservedStock = 0;
      orm.version = 1;

      const result = ProductMapper.toDomain(orm);

      expect(result.isErr()).toBe(true);
    });

    it('should return err when stock is negative', () => {
      const orm = new ProductOrm();
      orm.id = 'prod-123';
      orm.name = 'Test Product';
      orm.price = 10000;
      orm.stock = -1;
      orm.reservedStock = 0;
      orm.version = 1;

      const result = ProductMapper.toDomain(orm);

      expect(result.isErr()).toBe(true);
    });
  });

  describe('toOrm', () => {
    it('should map a Product domain entity to an ORM entity', () => {
      const priceResult = Money.create('10000', 'USD');
      const stockResult = Stock.create(50, 0);
      expect(priceResult.isOk()).toBe(true);
      expect(stockResult.isOk()).toBe(true);
      if (!priceResult.isOk() || !stockResult.isOk()) throw new Error('Setup failed');

      const productResult = Product.create({
        id: 'prod-123',
        name: 'Test Product',
        description: 'A test product',
        category: 'test',
        price: priceResult.value,
        stock: stockResult.value,
        imageUrl: 'https://example.com/image.jpg',
        version: 1,
      });
      expect(productResult.isOk()).toBe(true);
      if (!productResult.isOk()) throw new Error('Setup failed');

      const orm = ProductMapper.toOrm(productResult.value);

      expect(orm.id).toBe('prod-123');
      expect(orm.name).toBe('Test Product');
      expect(orm.price).toBe(10000);
      expect(orm.stock).toBe(50);
      expect(orm.reservedStock).toBe(0);
      expect(orm.version).toBe(1);
    });
  });
});
