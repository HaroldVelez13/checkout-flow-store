import { err, ok, Result } from 'neverthrow';
import { CustomerOrm } from './customer.orm-entity.js';
import { Customer } from '../../../domain/customer.js';

export class CustomerMapper {
  static toDomain(orm: CustomerOrm): Result<Customer, Error> {
    return Customer.create({
      id: orm.id,
      email: orm.email,
      name: orm.name,
      phone: orm.phone ?? undefined,
      address: orm.address ?? undefined,
      city: orm.city ?? undefined,
      departamento: orm.departamento ?? undefined,
      createdAt: orm.createdAt,
      updatedAt: orm.updatedAt,
    });
  }

  static toOrm(domain: Customer): CustomerOrm {
    const orm = new CustomerOrm();
    orm.id = domain.id;
    orm.email = domain.email;
    orm.name = domain.name;
    orm.phone = domain.phone ?? null;
    orm.address = domain.address ?? null;
    orm.city = domain.city ?? null;
    orm.departamento = domain.departamento ?? null;
    return orm;
  }
}
