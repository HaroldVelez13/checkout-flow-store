import { TypeOrmCustomerRepository } from '../customer.repository.js';
import { CustomerRepository, CUSTOMER_REPOSITORY } from '../../../../domain/ports.js';
import { Customer } from '../../../../domain/customer.js';
import { Repository, QueryFailedError } from 'typeorm';
import { jest } from '@jest/globals';

const mockRepository = () => ({
  save: jest.fn(),
  findOne: jest.fn(),
});

describe('TypeOrmCustomerRepository', () => {
  let repository: TypeOrmCustomerRepository;
  let mockRepo: jest.Mocked<Repository<any>>;

  beforeEach(() => {
    mockRepo = mockRepository() as jest.Mocked<Repository<any>>;
    repository = new TypeOrmCustomerRepository(mockRepo);
  });

  describe('save', () => {
    it('should save a customer successfully', async () => {
      const customerResult = Customer.create({
        id: 'cust-123',
        email: 'test@example.com',
        name: 'John Doe',
      });
      expect(customerResult.isOk()).toBe(true);

      mockRepo.save.mockResolvedValue({});

      const result = await repository.save(customerResult.value!);
      expect(result.isOk()).toBe(true);
      expect(mockRepo.save).toHaveBeenCalledTimes(1);
    });

    it('should return QueryFailedError when save fails', async () => {
      const customerResult = Customer.create({
        id: 'cust-123',
        email: 'test@example.com',
        name: 'John Doe',
      });
      expect(customerResult.isOk()).toBe(true);

      const queryError = new QueryFailedError('query', [], false);
      mockRepo.save.mockRejectedValue(queryError);

      const result = await repository.save(customerResult.value!);
      expect(result.isErr()).toBe(true);
      if (result.isErr()) {
        expect(result.error.kind).toBe('query_failed');
      }
    });

    it('should return unknown error for non-query failures', async () => {
      const customerResult = Customer.create({
        id: 'cust-123',
        email: 'test@example.com',
        name: 'John Doe',
      });
      expect(customerResult.isOk()).toBe(true);

      mockRepo.save.mockRejectedValue(new Error('db connection error'));

      const result = await repository.save(customerResult.value!);
      expect(result.isErr()).toBe(true);
      if (result.isErr()) {
        expect(result.error.kind).toBe('unknown');
      }
    });
  });

  describe('findById', () => {
    it('should return customer when found', async () => {
      const orm = {
        id: 'cust-123',
        email: 'test@example.com',
        name: 'John Doe',
        phone: null,
        address: null,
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
      const queryError = new QueryFailedError('query', [], false);
      mockRepo.findOne.mockRejectedValue(queryError);

      const result = await repository.findById('cust-123');
      expect(result.isErr()).toBe(true);
      if (result.isErr()) {
        expect(result.error.kind).toBe('query_failed');
      }
    });
  });

  describe('findByEmail', () => {
    it('should return customer when found', async () => {
      const orm = {
        id: 'cust-123',
        email: 'test@example.com',
        name: 'John Doe',
        phone: null,
        address: null,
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
      const queryError = new QueryFailedError('query', [], false);
      mockRepo.findOne.mockRejectedValue(queryError);

      const result = await repository.findByEmail('test@example.com');
      expect(result.isErr()).toBe(true);
      if (result.isErr()) {
        expect(result.error.kind).toBe('query_failed');
      }
    });
  });

  it('CUSTOMER_REPOSITORY should be exported', () => {
    expect(CUSTOMER_REPOSITORY).toBeDefined();
    expect(typeof CUSTOMER_REPOSITORY).toBe('symbol');
  });
});
