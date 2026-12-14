import { err, ok, Result } from 'neverthrow';

class DomainError extends Error {
  constructor(public readonly kind: string, message: string) {
    super(message);
    this.name = 'DomainError';
  }
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export interface CustomerProps {
  id?: string;
  email: string;
  name: string;
  phone: string;
  address: string;
  city: string;
  departamento: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export class Customer {
  private constructor(
    readonly id: string,
    readonly email: string,
    readonly name: string,
    readonly phone: string,
    readonly address: string,
    readonly city: string,
    readonly departamento: string,
    readonly createdAt: Date,
    readonly updatedAt: Date,
  ) {}

  static create(props: CustomerProps): Result<Customer, Error> {
    const email = props.email.trim().toLowerCase();
    if (!EMAIL_REGEX.test(email)) {
      return err(new DomainError('invalid_email', 'Email is invalid'));
    }

    const name = props.name.trim();
    if (!name) {
      return err(new DomainError('invalid_name', 'Name is required'));
    }

    const phone = props.phone.trim();
    if (!phone) {
      return err(new DomainError('invalid_phone', 'Phone is required'));
    }

    const address = props.address.trim();
    if (!address) {
      return err(new DomainError('invalid_address', 'Address is required'));
    }

    const city = props.city.trim();
    if (!city) {
      return err(new DomainError('invalid_city', 'City is required'));
    }

    const departamento = props.departamento.trim();
    if (!departamento) {
      return err(new DomainError('invalid_departamento', 'Departamento is required'));
    }

    const now = new Date();
    return ok(
      new Customer(
        props.id ?? crypto.randomUUID(),
        email,
        name,
        phone,
        address,
        city,
        departamento,
        props.createdAt ?? now,
        props.updatedAt ?? now,
      ),
    );
  }
}
