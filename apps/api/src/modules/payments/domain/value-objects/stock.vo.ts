import { err, ok, Result } from 'neverthrow';

class StockDomainError extends Error {
  constructor(public readonly kind: string, message: string) {
    super(message);
    this.name = 'StockDomainError';
  }
}

export class Stock {
  private constructor(
    readonly value: number,
    readonly reservedStock: number,
  ) {}

  static create(stock: number, reservedStock: number): Result<Stock, StockDomainError> {
    if (!Number.isInteger(stock) || stock < 0) {
      return err(new StockDomainError('invalid_stock', 'Stock must be a non-negative integer'));
    }
    if (!Number.isInteger(reservedStock) || reservedStock < 0) {
      return err(new StockDomainError('invalid_reserved_stock', 'Reserved stock must be a non-negative integer'));
    }
    return ok(new Stock(stock, reservedStock));
  }

  canReserve(qty: number): boolean {
    return Number.isInteger(qty) && qty >= 0 && qty <= this.value;
  }

  reserve(qty: number): Result<Stock, StockDomainError> {
    if (!this.canReserve(qty)) {
      return err(new StockDomainError('insufficient_stock', 'Insufficient stock available to reserve'));
    }
    return ok(new Stock(this.value - qty, this.reservedStock + qty));
  }

  release(qty: number): Result<Stock, StockDomainError> {
    if (!Number.isInteger(qty) || qty < 0 || qty > this.reservedStock) {
      return err(new StockDomainError('invalid_release', 'Cannot release more than reserved stock'));
    }
    return ok(new Stock(this.value + qty, this.reservedStock - qty));
  }

  confirm(qty: number): Result<Stock, StockDomainError> {
    if (!Number.isInteger(qty) || qty < 0 || qty > this.reservedStock) {
      return err(new StockDomainError('invalid_confirm', 'Cannot confirm more than reserved stock'));
    }
    return ok(new Stock(this.value - qty, this.reservedStock - qty));
  }

  isLowStock(threshold: number): boolean {
    return this.value <= threshold;
  }
}
