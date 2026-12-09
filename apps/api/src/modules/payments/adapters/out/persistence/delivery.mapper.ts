import { err, ok, Result } from 'neverthrow';
import { DeliveryOrm } from './delivery.orm-entity.js';
import { Delivery } from '../../../domain/delivery.js';

export class DeliveryMapper {
  static toDomain(orm: DeliveryOrm): Result<Delivery, Error> {
    return Delivery.create({
      id: orm.id,
      transactionId: orm.transactionId,
      customerId: orm.customerId,
      address: orm.address,
      city: orm.city,
      status: orm.status,
      createdAt: orm.createdAt,
      updatedAt: orm.updatedAt,
    });
  }

  static toOrm(domain: Delivery): DeliveryOrm {
    const orm = new DeliveryOrm();
    orm.id = domain.id;
    orm.transactionId = domain.transactionId;
    orm.customerId = domain.customerId;
    orm.address = domain.address;
    orm.city = domain.city;
    orm.status = domain.status;
    return orm;
  }
}
