import { CustomerMapper } from '../customer.mapper.js';
import { CustomerOrm } from '../customer.orm-entity.js';
import { Customer } from '../../../../domain/customer.js';

describe('CustomerMapper', () => {
  describe('toDomain', () => {
    it('should map a valid ORM entity to a Customer domain entity', () => {
      const orm = new CustomerOrm();
      orm.id = 'cust-123';
      orm.email = 'test@example.com';
      orm.name = 'John Doe';
      orm.phone = '1234567890';
      orm.address = '123 Main St';
      orm.createdAt = new Date('2024-01-01');
      orm.updatedAt = new Date('2024-01-02');

      const result = CustomerMapper.toDomain(orm);

      expect(result.isOk()).toBe(true);
      if (result.isOk()) {
        expect(result.value.id).toBe('cust-123');
        expect(result.value.email).toBe('test@example.com');
        expect(result.value.name).toBe('John Doe');
        expect(result.value.phone).toBe('1234567890');
        expect(result.value.address).toBe('123 Main St');
      }
    });

    it('should map null optional fields to undefined', () => {
      const orm = new CustomerOrm();
      orm.id = 'cust-123';
      orm.email = 'test@example.com';
      orm.name = 'John Doe';
      orm.phone = null;
      orm.address = null;
      orm.createdAt = new Date('2024-01-01');
      orm.updatedAt = new Date('2024-01-02');

      const result = CustomerMapper.toDomain(orm);

      expect(result.isOk()).toBe(true);
      if (result.isOk()) {
        expect(result.value.phone).toBeUndefined();
        expect(result.value.address).toBeUndefined();
      }
    });
  });

  describe('toOrm', () => {
    it('should map a Customer domain entity to an ORM entity', () => {
      const customerResult = Customer.create({
        id: 'cust-123',
        email: 'test@example.com',
        name: 'John Doe',
        phone: '1234567890',
        address: '123 Main St',
      });
      expect(customerResult.isOk()).toBe(true);

      const orm = CustomerMapper.toOrm(customerResult.value!);

      expect(orm.id).toBe('cust-123');
      expect(orm.email).toBe('test@example.com');
      expect(orm.name).toBe('John Doe');
      expect(orm.phone).toBe('1234567890');
      expect(orm.address).toBe('123 Main St');
    });

    it('should map undefined optional fields to null', () => {
      const customerResult = Customer.create({
        id: 'cust-123',
        email: 'test@example.com',
        name: 'John Doe',
      });
      expect(customerResult.isOk()).toBe(true);

      const orm = CustomerMapper.toOrm(customerResult.value!);

      expect(orm.phone).toBeNull();
      expect(orm.address).toBeNull();
    });
  });
});
