import { err, ok, Result } from 'neverthrow';
import { ProductOrm } from './product.orm-entity.js';
import { Product } from '../../../domain/product.js';
import { Money } from '../../../domain/value-objects/money.vo.js';
import { Stock } from '../../../domain/value-objects/stock.vo.js';

export class ProductMapper {
  static toDomain(orm: ProductOrm): Result<Product, Error> {
    const priceResult = Money.create(String(orm.price), orm.currency);
    if (priceResult.isErr()) {
      return err(priceResult.error);
    }

    const stockResult = Stock.create(orm.stock, orm.reservedStock);
    if (stockResult.isErr()) {
      return err(stockResult.error);
    }

    return Product.create({
      id: orm.id,
      name: orm.name,
      description: orm.description,
      category: orm.category,
      imageUrl: orm.imageUrl,
      price: priceResult.value,
      stock: stockResult.value,
      version: orm.version,
    });
  }

  static toOrm(domain: Product): ProductOrm {
    const orm = new ProductOrm();
    orm.id = domain.id;
    orm.name = domain.name;
    orm.description = domain.description;
    orm.category = domain.category;
    orm.imageUrl = domain.imageUrl;
    orm.price = parseInt(domain.price.amount, 10);
    orm.currency = domain.price.currency;
    orm.stock = domain.stock.value;
    orm.reservedStock = domain.stock.reservedStock;
    orm.version = domain.version;
    return orm;
  }
}
