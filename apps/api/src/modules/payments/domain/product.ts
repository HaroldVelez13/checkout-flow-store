import { err, ok, Result } from 'neverthrow';
import { Money } from './value-objects/money.vo.js';
import { Stock } from './value-objects/stock.vo.js';

class DomainError extends Error {
  constructor(public readonly kind: string, message: string) {
    super(message);
    this.name = 'DomainError';
  }
}

export interface ProductProps {
  id?: string;
  name: string;
  price: Money;
  stock: Stock;
  version?: number;
}

export class Product {
  private constructor(
    readonly id: string,
    readonly name: string,
    readonly price: Money,
    readonly stock: Stock,
    readonly version: number,
  ) {}

  static create(props: ProductProps): Result<Product, Error> {
    if (!props.name || props.name.trim().length === 0) {
      return err(new DomainError('invalid_name', 'Name is required'));
    }
    return ok(
      new Product(
        props.id ?? crypto.randomUUID(),
        props.name.trim(),
        props.price,
        props.stock,
        props.version ?? 0,
      ),
    );
  }
}
