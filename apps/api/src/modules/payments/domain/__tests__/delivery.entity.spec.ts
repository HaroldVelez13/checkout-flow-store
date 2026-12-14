import { Delivery, DeliveryStatus } from '../delivery.js';

describe('Delivery entity', () => {
  const validProps = () => ({
    transactionId: crypto.randomUUID(),
    customerId: crypto.randomUUID(),
    address: 'Calle 123 #45-67',
    city: 'Bogotá',
    departamento: 'Cundinamarca',
    quantity: 1,
  });

  it('should create a valid PENDING delivery', () => {
    const result = Delivery.create(validProps());
    expect(result.isOk()).toBe(true);
    if (result.isOk()) {
      expect(result.value.status).toBe(DeliveryStatus.PENDING);
      expect(result.value.address).toBe('Calle 123 #45-67');
      expect(result.value.city).toBe('Bogotá');
      expect(result.value.id).toBeDefined();
      expect(result.value.createdAt).toBeInstanceOf(Date);
      expect(result.value.updatedAt).toBeInstanceOf(Date);
    }
  });

  it('should reject an empty address', () => {
    const result = Delivery.create({ ...validProps(), address: '   ' });
    expect(result.isErr()).toBe(true);
    if (result.isErr()) {
      expect((result.error as unknown as { kind: string }).kind).toBe('invalid_address');
    }
  });

  it('should ship a PENDING delivery', () => {
    const createResult = Delivery.create(validProps());
    expect(createResult.isOk()).toBe(true);
    if (!createResult.isOk()) {
      throw new Error('Setup failed');
    }

    const result = createResult.value.ship();
    expect(result.isOk()).toBe(true);
    if (result.isOk()) {
      expect(result.value.status).toBe(DeliveryStatus.SHIPPED);
    }
  });

  it('should reject delivering a delivery that is still PENDING', () => {
    const createResult = Delivery.create(validProps());
    expect(createResult.isOk()).toBe(true);
    if (!createResult.isOk()) {
      throw new Error('Setup failed');
    }

    const result = createResult.value.deliver();
    expect(result.isErr()).toBe(true);
    if (result.isErr()) {
      expect((result.error as unknown as { kind: string }).kind).toBe('invalid_transition');
    }
  });
});
