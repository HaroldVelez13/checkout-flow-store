import { TypeOrmTransactionRepository } from '../transaction.repository.js';
import { TransactionRepository, TRANSACTION_REPOSITORY } from '../../../../domain/ports.js';
import { Transaction } from '../../../../domain/transaction.js';
import { Repository, QueryFailedError } from 'typeorm';
import { TransactionStatus } from '../../../../domain/transaction.js';
import { vi } from 'vitest';

const mockRepository = () => ({
  save: vi.fn(),
  findOne: vi.fn(),
});

describe('TypeOrmTransactionRepository', () => {
  let repository: TypeOrmTransactionRepository;
  let mockRepo: { save: ReturnType<typeof vi.fn>; findOne: ReturnType<typeof vi.fn> };

  beforeEach(() => {
    mockRepo = mockRepository();
    repository = new TypeOrmTransactionRepository(mockRepo as unknown as Repository<any>);
  });

  describe('save', () => {
    it('should save a transaction successfully', async () => {
      const transactionResult = Transaction.create({
        id: 'txn-123',
        reference: 'ORDER-test',
        amountInCents: 10000,
        quantity: 1,
        currency: 'COP',
        status: TransactionStatus.PENDING,
        productId: 'prod-123',
      });
      expect(transactionResult.isOk()).toBe(true);
      if (!transactionResult.isOk()) throw new Error('Setup failed');

      mockRepo.save.mockResolvedValue({});

      const result = await repository.save(transactionResult.value);
      expect(result.isOk()).toBe(true);
      expect(mockRepo.save).toHaveBeenCalledTimes(1);
    });

    it('should return QueryFailedError when save fails', async () => {
      const transactionResult = Transaction.create({
        id: 'txn-123',
        reference: 'ORDER-test',
        amountInCents: 10000,
        quantity: 1,
        currency: 'COP',
        status: TransactionStatus.PENDING,
        productId: 'prod-123',
      });
      expect(transactionResult.isOk()).toBe(true);
      if (!transactionResult.isOk()) throw new Error('Setup failed');

      const queryError = new QueryFailedError('query', [], new Error('db error'));
      mockRepo.save.mockRejectedValue(queryError);

      const result = await repository.save(transactionResult.value);
      expect(result.isErr()).toBe(true);
      if (result.isErr()) {
        expect((result.error as unknown as { kind: string }).kind).toBe('query_failed');
      }
    });

    it('should return unknown error for non-query failures', async () => {
      const transactionResult = Transaction.create({
        id: 'txn-123',
        reference: 'ORDER-test',
        amountInCents: 10000,
        quantity: 1,
        currency: 'COP',
        status: TransactionStatus.PENDING,
        productId: 'prod-123',
      });
      expect(transactionResult.isOk()).toBe(true);
      if (!transactionResult.isOk()) throw new Error('Setup failed');

      mockRepo.save.mockRejectedValue(new Error('db connection error'));

      const result = await repository.save(transactionResult.value);
      expect(result.isErr()).toBe(true);
      if (result.isErr()) {
        expect((result.error as unknown as { kind: string }).kind).toBe('unknown');
      }
    });
  });

  describe('findById', () => {
    it('should return transaction when found', async () => {
      const orm = {
        id: 'txn-123',
        reference: 'ORDER-test',
        amountInCents: '10000',
        currency: 'COP',
        status: TransactionStatus.PENDING,
        productId: 'prod-123',
        customerId: null,
        wompiId: null,
        acceptanceToken: null,
        quantity: 1,
        version: 1,
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      mockRepo.findOne.mockResolvedValue(orm);

      const result = await repository.findById('txn-123');
      expect(result.isOk()).toBe(true);
      if (result.isOk()) {
        expect(result.value).not.toBeNull();
        expect(result.value!.id).toBe('txn-123');
      }
    });

    it('should return null when transaction not found', async () => {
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

      const result = await repository.findById('txn-123');
      expect(result.isErr()).toBe(true);
      if (result.isErr()) {
        expect((result.error as unknown as { kind: string }).kind).toBe('query_failed');
      }
    });
  });

  describe('findByReference', () => {
    it('should return transaction when found', async () => {
      const orm = {
        id: 'txn-123',
        reference: 'ORDER-test',
        amountInCents: '10000',
        currency: 'COP',
        status: TransactionStatus.PENDING,
        productId: 'prod-123',
        customerId: null,
        wompiId: null,
        acceptanceToken: null,
        quantity: 1,
        version: 1,
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      mockRepo.findOne.mockResolvedValue(orm);

      const result = await repository.findByReference('ORDER-test');
      expect(result.isOk()).toBe(true);
      if (result.isOk()) {
        expect(result.value).not.toBeNull();
        expect(result.value!.reference).toBe('ORDER-test');
      }
    });

    it('should return null when transaction not found', async () => {
      mockRepo.findOne.mockResolvedValue(null);

      const result = await repository.findByReference('nonexistent');
      expect(result.isOk()).toBe(true);
      if (result.isOk()) {
        expect(result.value).toBeNull();
      }
    });

    it('should return QueryFailedError when findByReference fails', async () => {
      const queryError = new QueryFailedError('query', [], new Error('db error'));
      mockRepo.findOne.mockRejectedValue(queryError);

      const result = await repository.findByReference('ORDER-test');
      expect(result.isErr()).toBe(true);
      if (result.isErr()) {
        expect((result.error as unknown as { kind: string }).kind).toBe('query_failed');
      }
      expect(result.isErr()).toBe(true);
      if (result.isErr()) {
        expect((result.error as unknown as { kind: string }).kind).toBe('query_failed');
      }
    });
  });

  it('TRANSACTION_REPOSITORY should be exported', () => {
    expect(TRANSACTION_REPOSITORY).toBeDefined();
    expect(typeof TRANSACTION_REPOSITORY).toBe('symbol');
  });
});
