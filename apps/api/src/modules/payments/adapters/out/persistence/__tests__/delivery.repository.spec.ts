import { TypeOrmDeliveryRepository } from '../delivery.repository.js';
import { DeliveryRepository, DELIVERY_REPOSITORY } from '../../../../domain/ports.js';
import { Delivery } from '../../../../domain/delivery.js';
import { DeliveryStatus } from '../../../../domain/delivery.js';
import { Repository, QueryFailedError } from 'typeorm';
import { vi } from 'vitest';

const mockRepository = () => ({
  save: vi.fn(),
  findOne: vi.fn(),
});

describe('TypeOrmDeliveryRepository', () => {
  let repository: TypeOrmDeliveryRepository;
  let mockRepo: { save: ReturnType<typeof vi.fn>; findOne: ReturnType<typeof vi.fn> };

  beforeEach(() => {
    mockRepo = mockRepository();
    repository = new TypeOrmDeliveryRepository(mockRepo as unknown as Repository<any>);
  });

  describe('save', () => {
    it('should save a delivery successfully', async () => {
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
      if (!deliveryResult.isOk()) throw new Error('Setup failed');

      mockRepo.save.mockResolvedValue({});

      const result = await repository.save(deliveryResult.value);
      expect(result.isOk()).toBe(true);
      expect(mockRepo.save).toHaveBeenCalledTimes(1);
    });

    it('should return QueryFailedError when save fails', async () => {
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
      if (!deliveryResult.isOk()) throw new Error('Setup failed');

      const queryError = new QueryFailedError('query', [], new Error('db error'));
      mockRepo.save.mockRejectedValue(queryError);

      const result = await repository.save(deliveryResult.value);
      expect(result.isErr()).toBe(true);
      if (result.isErr()) {
        expect((result.error as unknown as unknown as { kind: string }).kind).toBe('query_failed');
      }
    });

    it('should return unknown error for non-query failures', async () => {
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
      if (!deliveryResult.isOk()) throw new Error('Setup failed');

      mockRepo.save.mockRejectedValue(new Error('db connection error'));

      const result = await repository.save(deliveryResult.value);
      expect(result.isErr()).toBe(true);
      if (result.isErr()) {
        expect((result.error as unknown as unknown as { kind: string }).kind).toBe('unknown');
      }
    });
  });

  describe('findById', () => {
    it('should return delivery when found', async () => {
      const orm = {
        id: 'del-123',
        transactionId: 'txn-123',
        customerId: 'cust-123',
        address: '123 Main St',
        city: 'Bogota',
        departamento: 'Cundinamarca',
        quantity: 1,
        status: 'PENDING',
        version: 1,
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      mockRepo.findOne.mockResolvedValue(orm);

      const result = await repository.findById('del-123');
      expect(result.isOk()).toBe(true);
      if (result.isOk()) {
        expect(result.value).not.toBeNull();
        expect(result.value!.id).toBe('del-123');
      }
    });

    it('should return null when delivery not found', async () => {
      mockRepo.findOne.mockResolvedValue(null);

      const result = await repository.findById('nonexistent');
      expect(result.isOk()).toBe(true);
      if (result.isOk()) {
        expect(result.value).toBeNull();
      }
    });

    it('should return QueryFailedError when findById fails', async () => {
      const queryError = new QueryFailedError('query', [], new Error('db error'));
      mockRepo.findOne.mockRejectedValue(queryError);

      const result = await repository.findById('del-123');
      expect(result.isErr()).toBe(true);
      if (result.isErr()) {
        expect((result.error as unknown as { kind: string }).kind).toBe('query_failed');
      }
    });
  });

  describe('findByTransactionId', () => {
    it('should return delivery when found', async () => {
      const orm = {
        id: 'del-123',
        transactionId: 'txn-123',
        customerId: 'cust-123',
        address: '123 Main St',
        city: 'Bogota',
        departamento: 'Cundinamarca',
        quantity: 1,
        status: 'PENDING',
        version: 1,
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      mockRepo.findOne.mockResolvedValue(orm);

      const result = await repository.findByTransactionId('txn-123');
      expect(result.isOk()).toBe(true);
      if (result.isOk()) {
        expect(result.value).not.toBeNull();
        expect(result.value!.transactionId).toBe('txn-123');
      }
    });

    it('should return null when delivery not found', async () => {
      mockRepo.findOne.mockResolvedValue(null);

      const result = await repository.findByTransactionId('nonexistent');
      expect(result.isOk()).toBe(true);
      if (result.isOk()) {
        expect(result.value).toBeNull();
      }
    });

    it('should return QueryFailedError when findByTransactionId fails', async () => {
      const queryError = new QueryFailedError('query', [], new Error('db error'));
      mockRepo.findOne.mockRejectedValue(queryError);

      const result = await repository.findByTransactionId('txn-123');
      expect(result.isErr()).toBe(true);
      if (result.isErr()) {
        expect((result.error as unknown as { kind: string }).kind).toBe('query_failed');
      }
    });
  });

  it('DELIVERY_REPOSITORY should be exported', () => {
    expect(DELIVERY_REPOSITORY).toBeDefined();
    expect(typeof DELIVERY_REPOSITORY).toBe('symbol');
  });
});
