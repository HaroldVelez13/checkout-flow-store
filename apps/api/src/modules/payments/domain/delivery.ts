import { err, ok, Result } from 'neverthrow';

class DomainError extends Error {
  constructor(public readonly kind: string, message: string) {
    super(message);
    this.name = 'DomainError';
  }
}

export enum DeliveryStatus {
  PENDING = 'PENDING',
  SHIPPED = 'SHIPPED',
  DELIVERED = 'DELIVERED',
  FAILED = 'FAILED',
}

export interface DeliveryProps {
  id?: string;
  transactionId: string;
  customerId: string;
  address: string;
  city: string;
  status?: DeliveryStatus;
  createdAt?: Date;
  updatedAt?: Date;
}

export class Delivery {
  private constructor(
    readonly id: string,
    readonly transactionId: string,
    readonly customerId: string,
    readonly address: string,
    readonly city: string,
    readonly status: DeliveryStatus,
    readonly createdAt: Date,
    readonly updatedAt: Date,
  ) {}

  static create(props: DeliveryProps): Result<Delivery, Error> {
    const address = props.address.trim();
    if (!address) {
      return err(new DomainError('invalid_address', 'Address is required'));
    }

    const city = props.city.trim();
    if (!city) {
      return err(new DomainError('invalid_city', 'City is required'));
    }

    const now = new Date();
    return ok(
      new Delivery(
        props.id ?? crypto.randomUUID(),
        props.transactionId,
        props.customerId,
        address,
        city,
        props.status ?? DeliveryStatus.PENDING,
        props.createdAt ?? now,
        props.updatedAt ?? now,
      ),
    );
  }

  ship(): Result<Delivery, Error> {
    if (this.status !== DeliveryStatus.PENDING) {
      return err(
        new DomainError(
          'invalid_transition',
          `Cannot ship a delivery in status ${this.status}`,
        ),
      );
    }
    return this.transition(DeliveryStatus.SHIPPED);
  }

  deliver(): Result<Delivery, Error> {
    if (this.status !== DeliveryStatus.SHIPPED) {
      return err(
        new DomainError(
          'invalid_transition',
          `Cannot deliver a delivery in status ${this.status}`,
        ),
      );
    }
    return this.transition(DeliveryStatus.DELIVERED);
  }

  private transition(nextStatus: DeliveryStatus): Result<Delivery, Error> {
    return ok(
      new Delivery(
        this.id,
        this.transactionId,
        this.customerId,
        this.address,
        this.city,
        nextStatus,
        this.createdAt,
        new Date(),
      ),
    );
  }
}
