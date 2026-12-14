import { Customer } from '../customer.js';

describe('Customer entity', () => {
  const validProps = () => ({
    email: 'customer@example.com',
    name: 'John Doe',
    phone: '3001234567',
    address: 'Calle 123',
    city: 'Bogota',
    departamento: 'Cundinamarca',
  });

  it('should create a valid customer', () => {
    const result = Customer.create(validProps());
    expect(result.isOk()).toBe(true);
    if (result.isOk()) {
      expect(result.value.email).toBe('customer@example.com');
      expect(result.value.name).toBe('John Doe');
      expect(result.value.id).toBeDefined();
      expect(result.value.createdAt).toBeInstanceOf(Date);
      expect(result.value.updatedAt).toBeInstanceOf(Date);
    }
  });

  it('should reject an invalid email', () => {
    const result = Customer.create({ ...validProps(), email: 'not-an-email' });
    expect(result.isErr()).toBe(true);
    if (result.isErr()) {
      expect((result.error as unknown as { kind: string }).kind).toBe('invalid_email');
    }
  });

  it('should reject an empty name', () => {
    const result = Customer.create({ ...validProps(), name: '   ' });
    expect(result.isErr()).toBe(true);
    if (result.isErr()) {
      expect((result.error as unknown as { kind: string }).kind).toBe('invalid_name');
    }
  });
});
