import { err, ok, Result } from 'neverthrow';

class DomainError extends Error {
  constructor(public readonly kind: string, message: string) {
    super(message);
    this.name = 'DomainError';
  }
}

export class Money {
  private constructor(
    readonly amount: string,
    readonly currency: string = 'USD',
  ) {}

  static create(cents: string | number, currency: string = 'USD'): Result<Money, Error> {
    const centsStr = typeof cents === 'number' ? String(cents) : cents;

    if (!/^\d+$/.test(centsStr)) {
      return err(new DomainError('invalid_amount', 'Amount must be a non-negative integer string'));
    }

    const num = BigInt(centsStr);
    if (num <= 0n) {
      return err(new DomainError('invalid_amount', 'Amount must be greater than 0'));
    }
    if (num > BigInt(Number.MAX_SAFE_INTEGER)) {
      return err(new DomainError('invalid_amount', 'Amount exceeds max safe integer'));
    }

    return ok(new Money(centsStr, currency));
  }
}

export class Stock {
  private constructor(readonly value: number) {}

  static create(quantity: number): Result<Stock, Error> {
    if (!Number.isInteger(quantity) || quantity < 0) {
      return err(new DomainError('invalid_stock', 'Stock must be a non-negative integer'));
    }
    return ok(new Stock(quantity));
  }

  checkAvailable(requested: number): Result<void, Error> {
    if (!Number.isInteger(requested) || requested < 0) {
      return err(new DomainError('invalid_requested_quantity', 'Requested quantity must be a non-negative integer'));
    }
    if (requested > this.value) {
      return err(new DomainError('insufficient_stock', 'Insufficient stock available'));
    }
    return ok(undefined);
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
