import { err, ok, Result } from 'neverthrow';

class MoneyDomainError extends Error {
  constructor(public readonly kind: string, message: string) {
    super(message);
    this.name = 'MoneyDomainError';
  }
}

export class Money {
  private constructor(
    readonly amount: string,
    readonly currency: string,
  ) {}

  static create(amountInCents: string, currency: string = 'USD'): Result<Money, MoneyDomainError> {
    if (!/^\d+$/.test(amountInCents)) {
      return err(new MoneyDomainError('invalid_amount', 'Amount must be a non-negative integer string'));
    }
    const num = BigInt(amountInCents);
    if (num <= 0n) {
      return err(new MoneyDomainError('invalid_amount', 'Amount must be greater than 0'));
    }
    if (num > BigInt(Number.MAX_SAFE_INTEGER)) {
      return err(new MoneyDomainError('invalid_amount', 'Amount exceeds max safe integer'));
    }
    return ok(new Money(amountInCents, currency));
  }

  add(other: Money): Result<Money, MoneyDomainError> {
    if (this.currency !== other.currency) {
      return err(new MoneyDomainError('currency_mismatch', 'Cannot add money with different currencies'));
    }
    const sum = BigInt(this.amount) + BigInt(other.amount);
    return Money.create(sum.toString(), this.currency);
  }

  subtract(other: Money): Result<Money, MoneyDomainError> {
    if (this.currency !== other.currency) {
      return err(new MoneyDomainError('currency_mismatch', 'Cannot subtract money with different currencies'));
    }
    const result = BigInt(this.amount) - BigInt(other.amount);
    if (result < 0n) {
      return err(new MoneyDomainError('insufficient_funds', 'Cannot subtract more than available amount'));
    }
    return Money.create(result.toString(), this.currency);
  }

  multiply(factor: number): Result<Money, MoneyDomainError> {
    if (!Number.isInteger(factor) || factor <= 0) {
      return err(new MoneyDomainError('invalid_factor', 'Factor must be a positive integer'));
    }
    const product = BigInt(this.amount) * BigInt(factor);
    return Money.create(product.toString(), this.currency);
  }

  isZero(): boolean {
    return BigInt(this.amount) === 0n;
  }

  isPositive(): boolean {
    return BigInt(this.amount) > 0n;
  }
}
