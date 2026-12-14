import { DeliveryMapper } from '../delivery.mapper.js';
import { DeliveryOrm } from '../delivery.orm-entity.js';
import { Delivery } from '../../../../domain/delivery.js';
import { DeliveryStatus } from '../../../../domain/delivery.js';

describe('DeliveryMapper', () => {
  describe('toDomain', () => {
    it('should map a valid ORM entity to a Delivery domain entity', () => {
      const orm = new DeliveryOrm();
      orm.id = 'del-123';
      orm.transactionId = 'txn-123';
      orm.customerId = 'cust-123';
      orm.address = '123 Main St';
      orm.city = 'Bogota';
      orm.departamento = 'Cundinamarca';
      orm.quantity = 1;
      orm.status = DeliveryStatus.PENDING;
      orm.version = 1;
      orm.createdAt = new Date('2024-01-01');
      orm.updatedAt = new Date('2024-01-02');

      const result = DeliveryMapper.toDomain(orm);

      expect(result.isOk()).toBe(true);
      if (result.isOk()) {
        expect(result.value.id).toBe('del-123');
        expect(result.value.transactionId).toBe('txn-123');
        expect(result.value.customerId).toBe('cust-123');
        expect(result.value.address).toBe('123 Main St');
        expect(result.value.city).toBe('Bogota');
        expect(result.value.status).toBe(DeliveryStatus.PENDING);
      }
    });
  });

  describe('toOrm', () => {
    it('should map a Delivery domain entity to an ORM entity', () => {
      const deliveryResult = Delivery.create({
        id: 'del-123',
        transactionId: 'txn-123',
        customerId: 'cust-123',
        address: '123 Main St',
        city: 'Bogota',
        departamento: 'Cundinamarca',
        quantity: 1,
        status: DeliveryStatus.PENDING,
      });
      expect(deliveryResult.isOk()).toBe(true);
      if (deliveryResult.isOk()) {
        const orm = DeliveryMapper.toOrm(deliveryResult.value);

        expect(orm.id).toBe('del-123');
        expect(orm.transactionId).toBe('txn-123');
        expect(orm.customerId).toBe('cust-123');
        expect(orm.address).toBe('123 Main St');
        expect(orm.city).toBe('Bogota');
        expect(orm.status).toBe(DeliveryStatus.PENDING);
      }
    });
  });
});
