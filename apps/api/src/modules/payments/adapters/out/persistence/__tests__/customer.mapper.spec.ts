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
      orm.city = 'Bogota';
      orm.departamento = 'Cundinamarca';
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

    it('should map a valid ORM entity to a Customer domain entity', () => {
      const orm = new CustomerOrm();
      orm.id = 'cust-123';
      orm.email = 'test@example.com';
      orm.name = 'John Doe';
      orm.phone = '1234567890';
      orm.address = '123 Main St';
      orm.city = 'Bogota';
      orm.departamento = 'Cundinamarca';
      orm.createdAt = new Date('2024-01-01');
      orm.updatedAt = new Date('2024-01-02');

      const result = CustomerMapper.toDomain(orm);

      expect(result.isOk()).toBe(true);
      if (result.isOk()) {
        expect(result.value.phone).toBe('1234567890');
        expect(result.value.address).toBe('123 Main St');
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
        city: 'Bogota',
        departamento: 'Cundinamarca',
      });
      expect(customerResult.isOk()).toBe(true);
      if (customerResult.isOk()) {
        const orm = CustomerMapper.toOrm(customerResult.value);

        expect(orm.id).toBe('cust-123');
        expect(orm.email).toBe('test@example.com');
        expect(orm.name).toBe('John Doe');
        expect(orm.phone).toBe('1234567890');
        expect(orm.address).toBe('123 Main St');
      }
    });

    it('should map defined optional fields to values', () => {
      const customerResult = Customer.create({
        id: 'cust-123',
        email: 'test@example.com',
        name: 'John Doe',
        phone: '1234567890',
        address: '123 Main St',
        city: 'Bogota',
        departamento: 'Cundinamarca',
      });
      expect(customerResult.isOk()).toBe(true);

      if (customerResult.isOk()) {
        const orm = CustomerMapper.toOrm(customerResult.value);

        expect(orm.phone).toBe('1234567890');
        expect(orm.address).toBe('123 Main St');
      }
    });
  });
});
