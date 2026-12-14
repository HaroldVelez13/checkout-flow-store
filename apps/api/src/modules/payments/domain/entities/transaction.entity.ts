import { err, ok, Result } from 'neverthrow';

class TransactionDomainError extends Error {
  constructor(public readonly kind: string, message: string) {
    super(message);
    this.name = 'TransactionDomainError';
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
  quantity: number;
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
  private _id: string;
  private _reference: string;
  private _amountInCents: number;
  private _quantity: number;
  private _currency: string;
  private _status: TransactionStatus;
  private _productId: string;
  private _customerId: string | undefined;
  private _wompiId: string | undefined;
  private _acceptanceToken: string | undefined;
  private _createdAt: Date;
  private _updatedAt: Date;

  private constructor(props: TransactionProps, forcePending: boolean = true) {
    this._id = props.id ?? crypto.randomUUID();
    this._reference = props.reference.trim();
    this._amountInCents = props.amountInCents;
    this._quantity = props.quantity;
    this._currency = props.currency ?? 'COP';
    this._status = forcePending ? TransactionStatus.PENDING : (props.status ?? TransactionStatus.PENDING);
    this._productId = props.productId;
    this._customerId = props.customerId;
    this._wompiId = props.wompiId;
    this._acceptanceToken = props.acceptanceToken;
    const now = new Date();
    this._createdAt = props.createdAt ?? now;
    this._updatedAt = props.updatedAt ?? now;
  }

  static create(props: TransactionProps): Result<Transaction, TransactionDomainError> {
    const reference = props.reference.trim();
    if (!reference) {
      return err(new TransactionDomainError('invalid_reference', 'Reference is required'));
    }

    if (!Number.isInteger(props.amountInCents) || props.amountInCents <= 0) {
      return err(new TransactionDomainError('invalid_amount', 'Amount in cents must be greater than 0'));
    }

    if (!Number.isInteger(props.quantity) || props.quantity < 1) {
      return err(new TransactionDomainError('invalid_quantity', 'Quantity must be a positive integer'));
    }

    // Only PENDING on creation — illegal states unrepresentable
    return ok(new Transaction(props, true));
  }

  /**
   * Restore a transaction from persistence with its stored status.
   * Used internally by mappers — not part of the public domain API.
   */
  static restore(props: TransactionProps): Result<Transaction, TransactionDomainError> {
    const reference = props.reference.trim();
    if (!reference) {
      return err(new TransactionDomainError('invalid_reference', 'Reference is required'));
    }

    if (!Number.isInteger(props.amountInCents) || props.amountInCents <= 0) {
      return err(new TransactionDomainError('invalid_amount', 'Amount in cents must be greater than 0'));
    }

    if (!Number.isInteger(props.quantity) || props.quantity < 1) {
      return err(new TransactionDomainError('invalid_quantity', 'Quantity must be a positive integer'));
    }

    return ok(new Transaction(props, false));
  }

  get id(): string {
    return this._id;
  }

  get reference(): string {
    return this._reference;
  }

  get amountInCents(): number {
    return this._amountInCents;
  }

  get quantity(): number {
    return this._quantity;
  }

  get currency(): string {
    return this._currency;
  }

  get status(): TransactionStatus {
    return this._status;
  }

  get productId(): string {
    return this._productId;
  }

  get customerId(): string | undefined {
    return this._customerId;
  }

  get wompiId(): string | undefined {
    return this._wompiId;
  }

  get acceptanceToken(): string | undefined {
    return this._acceptanceToken;
  }

  get createdAt(): Date {
    return this._createdAt;
  }

  get updatedAt(): Date {
    return this._updatedAt;
  }

  isFinal(): boolean {
    return (
      this._status === TransactionStatus.APPROVED ||
      this._status === TransactionStatus.DECLINED ||
      this._status === TransactionStatus.FAILED ||
      this._status === TransactionStatus.VOIDED
    );
  }

  approve(): Result<void, TransactionDomainError> {
    if (this._status !== TransactionStatus.PENDING) {
      return err(
        new TransactionDomainError(
          'invalid_transition',
          `Cannot approve a transaction in status ${this._status}`,
        ),
      );
    }
    this._status = TransactionStatus.APPROVED;
    this._updatedAt = new Date();
    return ok(undefined);
  }

  decline(): Result<void, TransactionDomainError> {
    if (this._status !== TransactionStatus.PENDING) {
      return err(
        new TransactionDomainError(
          'invalid_transition',
          `Cannot decline a transaction in status ${this._status}`,
        ),
      );
    }
    this._status = TransactionStatus.DECLINED;
    this._updatedAt = new Date();
    return ok(undefined);
  }

  fail(): Result<void, TransactionDomainError> {
    if (this._status !== TransactionStatus.PENDING) {
      return err(
        new TransactionDomainError(
          'invalid_transition',
          `Cannot fail a transaction in status ${this._status}`,
        ),
      );
    }
    this._status = TransactionStatus.FAILED;
    this._updatedAt = new Date();
    return ok(undefined);
  }

  void(): Result<void, TransactionDomainError> {
    if (this._status !== TransactionStatus.PENDING) {
      return err(
        new TransactionDomainError(
          'invalid_transition',
          `Cannot void a transaction in status ${this._status}`,
        ),
      );
    }
    this._status = TransactionStatus.VOIDED;
    this._updatedAt = new Date();
    return ok(undefined);
  }
}
