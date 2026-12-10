import { Test, TestingModule } from '@nestjs/testing';
import { TransactionsController } from '../transactions.controller.js';
import { CreateTransactionUseCase } from '../../../application/create-transaction.use-case.js';
import { ProcessWompiPaymentUseCase } from '../../../application/process-payment.use-case.js';
import { IdempotencyService } from '../../../application/services/idempotency.service.js';
import {
  TRANSACTION_REPOSITORY,
  TransactionRepository,
} from '../../../domain/ports.js';
import { err, ok, Result } from 'neverthrow';
import { Transaction } from '../../../domain/transaction.js';
import { TransactionStatus } from '../../../domain/transaction.js';
import { jest } from '@jest/globals';

describe('TransactionsController', () => {
  let controller: TransactionsController;
  let mockCreateTransactionUseCase: jest.Mocked<CreateTransactionUseCase>;
  let mockProcessWompiPaymentUseCase: jest.Mocked<ProcessWompiPaymentUseCase>;
  let mockTransactionRepository: jest.Mocked<TransactionRepository>;
  let mockIdempotencyService: jest.Mocked<{
    withIdempotency: <T>(key: string, execute: () => Promise<Result<T, Error>>) => Promise<Result<T, Error>>;
  }>;

  beforeEach(async () => {
    mockCreateTransactionUseCase = {
      execute: jest.fn(),
    } as unknown as jest.Mocked<CreateTransactionUseCase>;

    mockProcessWompiPaymentUseCase = {
      execute: jest.fn(),
    } as unknown as jest.Mocked<ProcessWompiPaymentUseCase>;

    mockTransactionRepository = {
      findById: jest.fn(),
      findByReference: jest.fn(),
      save: jest.fn(),
    } as unknown as jest.Mocked<TransactionRepository>;

    mockIdempotencyService = {
      withIdempotency: jest.fn(async <T>(key: string, execute: () => Promise<Result<T, Error>>) => execute()),
    } as unknown as jest.Mocked<{
      withIdempotency: <T>(key: string, execute: () => Promise<Result<T, Error>>) => Promise<Result<T, Error>>;
    }>;

    const module: TestingModule = await Test.createTestingModule({
      controllers: [TransactionsController],
      providers: [
        { provide: CreateTransactionUseCase, useValue: mockCreateTransactionUseCase },
        { provide: ProcessWompiPaymentUseCase, useValue: mockProcessWompiPaymentUseCase },
        { provide: TRANSACTION_REPOSITORY, useValue: mockTransactionRepository },
        { provide: IdempotencyService, useValue: mockIdempotencyService },
      ],
    }).compile();

    controller = module.get(TransactionsController);
  });

  describe('createTransaction', () => {
    it('should return created transaction', async () => {
      const dto = {
        productId: 'prod-123',
        quantity: 1,
        customerEmail: 'test@example.com',
        customerName: 'John Doe',
        acceptanceToken: 'token_123',
      };

      const transactionResult = Transaction.create({
        id: 'txn-123',
        reference: 'ORDER-test',
        amountInCents: 10000,
        currency: 'COP',
        status: TransactionStatus.PENDING,
        productId: 'prod-123',
      });
      expect(transactionResult.isOk()).toBe(true);

      mockCreateTransactionUseCase.execute.mockResolvedValue(
        ok(transactionResult.value!),
      );

      const result = await controller.createTransaction(dto);

      expect(result.success).toBe(true);
      expect(result.data.id).toBe('txn-123');
      expect(result.data.reference).toBe('ORDER-test');
      expect(mockCreateTransactionUseCase.execute).toHaveBeenCalledWith({
        productId: 'prod-123',
        quantity: 1,
        customerEmail: 'test@example.com',
        customerName: 'John Doe',
        acceptanceToken: 'token_123',
        cardToken: undefined,
        idempotencyKey: expect.any(String),
      });
    });

    it('should return error when use case fails', async () => {
      const dto = {
        productId: 'prod-123',
        quantity: 1,
        customerEmail: 'test@example.com',
        customerName: 'John Doe',
        acceptanceToken: 'token_123',
      };

      mockCreateTransactionUseCase.execute.mockResolvedValue(
        err({ kind: 'product_not_found', message: 'Product not found' }),
      );

      const result = await controller.createTransaction(dto);

      expect(result.success).toBe(false);
      expect(result.error.kind).toBe('product_not_found');
      expect(result.error.message).toBe('Product not found');
    });
  });

  describe('processPayment', () => {
    it('should return processed transaction', async () => {
      const transactionResult = Transaction.create({
        id: 'txn-123',
        reference: 'ORDER-test',
        amountInCents: 10000,
        currency: 'COP',
        status: TransactionStatus.APPROVED,
        productId: 'prod-123',
      });
      expect(transactionResult.isOk()).toBe(true);

      mockProcessWompiPaymentUseCase.execute.mockResolvedValue(
        ok(transactionResult.value!),
      );

      const result = await controller.processPayment('txn-123', {
        transactionId: 'txn-123',
        cardToken: 'card_token_123',
        installments: 1,
      });

      expect(result.success).toBe(true);
      expect(result.data.id).toBe('txn-123');
      expect(result.data.status).toBe(TransactionStatus.APPROVED);
    });

    it('should return error when use case fails', async () => {
      mockProcessWompiPaymentUseCase.execute.mockResolvedValue(
        err({ kind: 'transaction_not_found', message: 'Transaction not found' }),
      );

      const result = await controller.processPayment('txn-123', {
        transactionId: 'txn-123',
        cardToken: 'card_token_123',
        installments: 1,
      });

      expect(result.success).toBe(false);
      expect(result.error.kind).toBe('transaction_not_found');
    });
  });

  describe('getTransaction', () => {
    it('should return transaction when found', async () => {
      const transactionResult = Transaction.create({
        id: 'txn-123',
        reference: 'ORDER-test',
        amountInCents: 10000,
        currency: 'COP',
        status: TransactionStatus.PENDING,
        productId: 'prod-123',
      });
      expect(transactionResult.isOk()).toBe(true);

      mockTransactionRepository.findById.mockResolvedValue(ok(transactionResult.value));

      const result = await controller.getTransaction('txn-123');

      expect(result.success).toBe(true);
      expect(result.data.id).toBe('txn-123');
    });

    it('should throw NotFoundException when transaction not found', async () => {
      mockTransactionRepository.findById.mockResolvedValue(ok(null));

      await expect(controller.getTransaction('nonexistent')).rejects.toThrow();
    });

    it('should throw NotFoundException when repository fails', async () => {
      mockTransactionRepository.findById.mockResolvedValue(
        err(new Error('db error')),
      );

      await expect(controller.getTransaction('txn-123')).rejects.toThrow();
    });
  });

  describe('getTransactionByReference', () => {
    it('should return transaction when found', async () => {
      const transactionResult = Transaction.create({
        id: 'txn-123',
        reference: 'ORDER-test',
        amountInCents: 10000,
        currency: 'COP',
        status: TransactionStatus.PENDING,
        productId: 'prod-123',
      });
      expect(transactionResult.isOk()).toBe(true);

      mockTransactionRepository.findByReference.mockResolvedValue(ok(transactionResult.value));

      const result = await controller.getTransactionByReference('ORDER-test');

      expect(result.success).toBe(true);
      expect(result.data.reference).toBe('ORDER-test');
    });

    it('should throw NotFoundException when transaction not found', async () => {
      mockTransactionRepository.findByReference.mockResolvedValue(ok(null));

      await expect(
        controller.getTransactionByReference('nonexistent'),
      ).rejects.toThrow();
    });
  });
});
