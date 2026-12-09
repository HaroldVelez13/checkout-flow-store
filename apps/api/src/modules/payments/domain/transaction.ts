import { err, ok, Result } from 'neverthrow';

class DomainError extends Error {
  constructor(public readonly kind: string, message: string) {
    super(message);
    this.name = 'DomainError';
  }
}

export enum TransactionStatus {
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  DECLINED = 'DECLINED',
  FAILED = 'FAILED',
  VOIDED = 'VOIDED',
}

export interface TransactionProps {
  id?: string;
  reference: string;
  amountInCents: number;
  currency?: string;
  status?: TransactionStatus;
  productId: string;
  customerId?: string;
  wompiId?: string;
  acceptanceToken?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export class Transaction {
  private constructor(
    readonly id: string,
    readonly reference: string,
    readonly amountInCents: number,
    readonly currency: string,
    readonly status: TransactionStatus,
    readonly productId: string,
    readonly customerId: string | undefined,
    readonly wompiId: string | undefined,
    readonly acceptanceToken: string | undefined,
    readonly createdAt: Date,
    readonly updatedAt: Date,
  ) {}

  static create(props: TransactionProps): Result<Transaction, Error> {
    const reference = props.reference.trim();
    if (!reference) {
      return err(new DomainError('invalid_reference', 'Reference is required'));
    }

    if (!Number.isInteger(props.amountInCents) || props.amountInCents <= 0) {
      return err(new DomainError('invalid_amount', 'Amount in cents must be greater than 0'));
    }

    const now = new Date();
    return ok(
      new Transaction(
        props.id ?? crypto.randomUUID(),
        reference,
        props.amountInCents,
        props.currency ?? 'COP',
        props.status ?? TransactionStatus.PENDING,
        props.productId,
        props.customerId,
        props.wompiId,
        props.acceptanceToken,
        props.createdAt ?? now,
        props.updatedAt ?? now,
      ),
    );
  }

  approve(): Result<Transaction, Error> {
    if (this.status !== TransactionStatus.PENDING) {
      return err(
        new DomainError('invalid_transition', `Cannot approve a transaction in status ${this.status}`),
      );
    }
    return this.transition(TransactionStatus.APPROVED);
  }

  decline(): Result<Transaction, Error> {
    if (this.status !== TransactionStatus.PENDING) {
      return err(
        new DomainError('invalid_transition', `Cannot decline a transaction in status ${this.status}`),
      );
    }
    return this.transition(TransactionStatus.DECLINED);
  }

  fail(): Result<Transaction, Error> {
    if (this.status !== TransactionStatus.PENDING) {
      return err(
        new DomainError('invalid_transition', `Cannot fail a transaction in status ${this.status}`),
      );
    }
    return this.transition(TransactionStatus.FAILED);
  }

  private transition(nextStatus: TransactionStatus): Result<Transaction, Error> {
    return ok(
      new Transaction(
        this.id,
        this.reference,
        this.amountInCents,
        this.currency,
        nextStatus,
        this.productId,
        this.customerId,
        this.wompiId,
        this.acceptanceToken,
        this.createdAt,
        new Date(),
      ),
    );
  }
}
