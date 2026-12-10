/**
 * Money value object representing a monetary amount in cents with a currency.
 * Pure domain logic with zero dependencies.
 */
export class Money {
  readonly cents: number;
  readonly currency: string;

  constructor(cents: number, currency: string = 'COP') {
    if (cents < 0) {
      throw new Error('Money amount cannot be negative');
    }
    this.cents = cents;
    this.currency = currency;
  }

  static fromUnits(units: number, currency: string = 'COP'): Money {
    return new Money(Math.round(units * 100), currency);
  }

  add(other: Money): Money {
    if (this.currency !== other.currency) {
      throw new Error('Cannot add money with different currencies');
    }
    return new Money(this.cents + other.cents, this.currency);
  }

  multiply(multiplier: number): Money {
    return new Money(Math.round(this.cents * multiplier), this.currency);
  }

  equals(other: Money): boolean {
    return this.cents === other.cents && this.currency === other.currency;
  }

  isZero(): boolean {
    return this.cents === 0;
  }

  isPositive(): boolean {
    return this.cents > 0;
  }

  toFormattedString(locale: string = 'es-CO'): string {
    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency: this.currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(this.cents / 100);
  }

  toString(): string {
    return `${this.currency} ${(this.cents / 100).toFixed(2)}`;
  }
}
