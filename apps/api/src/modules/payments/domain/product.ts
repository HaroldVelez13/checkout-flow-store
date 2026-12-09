import { err, ok, Result } from 'neverthrow';

export class Money {
  private constructor(
    readonly amount: string,
    readonly currency: string = 'USD',
  ) {}

  static create(amount: string, currency: string = 'USD'): Result<Money, Error> {
    if (!/^\d+$/.test(amount)) {
      return err(new Error('Amount must be a non-negative integer string'));
    }
    return ok(new Money(amount, currency));
  }
}

export class Stock {
  private constructor(readonly value: number) {}

  static create(value: number): Result<Stock, Error> {
    if (!Number.isInteger(value) || value < 0) {
      return err(new Error('Stock must be a non-negative integer'));
    }
    return ok(new Stock(value));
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
      return err(new Error('Name is required'));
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
