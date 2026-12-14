import { TypeOrmCustomerRepository } from '../customer.repository.js';
import { CustomerRepository, CUSTOMER_REPOSITORY } from '../../../../domain/ports.js';
import { Customer } from '../../../../domain/customer.js';
import { Repository, QueryFailedError } from 'typeorm';
import { vi } from 'vitest';

const mockRepository = () => ({
  save: vi.fn(),
  findOne: vi.fn(),
});

describe('TypeOrmCustomerRepository', () => {
  let repository: TypeOrmCustomerRepository;
  let mockRepo: { save: ReturnType<typeof vi.fn>; findOne: ReturnType<typeof vi.fn> };

  beforeEach(() => {
    mockRepo = mockRepository();
    repository = new TypeOrmCustomerRepository(mockRepo as unknown as Repository<any>);
  });

  describe('save', () => {
    it('should save a customer successfully', async () => {
      const customerResult = Customer.create({
        id: 'cust-123',
        email: 'test@example.com',
        name: 'John Doe',
        phone: '3001234567',
        address: 'Calle 123',
        city: 'Bogota',
        departamento: 'Cundinamarca',
      });
      expect(customerResult.isOk()).toBe(true);
      if (!customerResult.isOk()) throw new Error('Setup failed');

      mockRepo.save.mockResolvedValue({});

      const result = await repository.save(customerResult.value);
      expect(result.isOk()).toBe(true);
      expect(mockRepo.save).toHaveBeenCalledTimes(1);
    });

    it('should return QueryFailedError when save fails', async () => {
      const customerResult = Customer.create({
        id: 'cust-123',
        email: 'test@example.com',
        name: 'John Doe',
        phone: '3001234567',
        address: 'Calle 123',
        city: 'Bogota',
        departamento: 'Cundinamarca',
      });
      expect(customerResult.isOk()).toBe(true);
      if (!customerResult.isOk()) throw new Error('Setup failed');

      const queryError = new QueryFailedError('query', [], new Error('db error'));
      mockRepo.save.mockRejectedValue(queryError);

      const result = await repository.save(customerResult.value);
      expect(result.isErr()).toBe(true);
      if (result.isErr()) {
        expect((result.error as unknown as { kind: string }).kind).toBe('query_failed');
      }
    });

    it('should return unknown error for non-query failures', async () => {
      const customerResult = Customer.create({
        id: 'cust-123',
        email: 'test@example.com',
        name: 'John Doe',
        phone: '3001234567',
        address: 'Calle 123',
        city: 'Bogota',
        departamento: 'Cundinamarca',
      });
      expect(customerResult.isOk()).toBe(true);
      if (!customerResult.isOk()) throw new Error('Setup failed');

      mockRepo.save.mockRejectedValue(new Error('db connection error'));

      const result = await repository.save(customerResult.value);
      expect(result.isErr()).toBe(true);
      if (result.isErr()) {
        expect((result.error as unknown as { kind: string }).kind).toBe('unknown');
      }
    });
  });

  describe('findById', () => {
    it('should return customer when found', async () => {
      const orm = {
        id: 'cust-123',
        email: 'test@example.com',
        name: 'John Doe',
        phone: '3001234567',
        address: 'Calle 123',
        city: 'Bogota',
        departamento: 'Cundinamarca',
      };
      mockRepo.findOne.mockResolvedValue(orm);

      const result = await repository.findById('cust-123');
      expect(result.isOk()).toBe(true);
      if (result.isOk()) {
        expect(result.value).not.toBeNull();
        expect(result.value!.id).toBe('cust-123');
      }
    });

    it('should return null when customer not found', async () => {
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

      const result = await repository.findById('cust-123');
      expect(result.isErr()).toBe(true);
      if (result.isErr()) {
        expect((result.error as unknown as { kind: string }).kind).toBe('query_failed');
      }
    });
  });

  describe('findByEmail', () => {
    it('should return customer when found', async () => {
      const orm = {
        id: 'cust-123',
        email: 'test@example.com',
        name: 'John Doe',
        phone: '3001234567',
        address: 'Calle 123',
        city: 'Bogota',
        departamento: 'Cundinamarca',
      };
      mockRepo.findOne.mockResolvedValue(orm);

      const result = await repository.findByEmail('test@example.com');
      expect(result.isOk()).toBe(true);
      if (result.isOk()) {
        expect(result.value).not.toBeNull();
        expect(result.value!.email).toBe('test@example.com');
      }
    });

    it('should return null when customer not found', async () => {
      mockRepo.findOne.mockResolvedValue(null);

      const result = await repository.findByEmail('nonexistent@example.com');
      expect(result.isOk()).toBe(true);
      if (result.isOk()) {
        expect(result.value).toBeNull();
      }
    });

    it('should return QueryFailedError when findByEmail fails', async () => {
      const queryError = new QueryFailedError('query', [], new Error('db error'));
      mockRepo.findOne.mockRejectedValue(queryError);

      const result = await repository.findByEmail('test@example.com');
      expect(result.isErr()).toBe(true);
      if (result.isErr()) {
        expect((result.error as unknown as { kind: string }).kind).toBe('query_failed');
      }
    });
  });

  it('CUSTOMER_REPOSITORY should be exported', () => {
    expect(CUSTOMER_REPOSITORY).toBeDefined();
    expect(typeof CUSTOMER_REPOSITORY).toBe('symbol');
  });
});
