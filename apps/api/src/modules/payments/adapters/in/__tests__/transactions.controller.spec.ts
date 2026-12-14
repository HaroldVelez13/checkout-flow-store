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
import { Transaction, TransactionStatus } from '../../../domain/entities/transaction.entity.js';
import { vi } from 'vitest';

interface CustomerDeliveryDto {
  name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  departamento: string;
}

interface DeliveryDetailDto {
  address: string;
  city: string;
  departamento: string;
  quantity: number;
}

describe('TransactionsController', () => {
  let controller: TransactionsController;
  let mockCreateTransactionUseCase: { execute: ReturnType<typeof vi.fn> };
  let mockProcessWompiPaymentUseCase: { execute: ReturnType<typeof vi.fn> };
  let mockTransactionRepository: { findById: ReturnType<typeof vi.fn>; findByReference: ReturnType<typeof vi.fn>; save: ReturnType<typeof vi.fn> };
  let mockIdempotencyService: { withIdempotency: ReturnType<typeof vi.fn> };

  beforeEach(async () => {
    mockCreateTransactionUseCase = {
      execute: vi.fn(),
    };

    mockProcessWompiPaymentUseCase = {
      execute: vi.fn(),
    };

    mockTransactionRepository = {
      findById: vi.fn(),
      findByReference: vi.fn(),
      save: vi.fn(),
    };

    mockIdempotencyService = {
      withIdempotency: vi.fn(async <T>(key: string, execute: () => Promise<Result<T, Error>>) => execute()),
    };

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
        customer: {
          name: 'John Doe',
          email: 'test@example.com',
          phone: '3001234567',
          address: 'Calle 123',
          city: 'Bogota',
          departamento: 'Cundinamarca',
        },
        delivery: {
          address: 'Calle 123',
          city: 'Bogota',
          departamento: 'Cundinamarca',
          quantity: 1,
        },
        acceptanceToken: 'token_123',
      };

      const transactionResult = Transaction.create({
        id: 'txn-123',
        reference: 'ORDER-test',
        amountInCents: 10000,
        quantity: 1,
        currency: 'COP',
        status: TransactionStatus.PENDING,
        productId: 'prod-123',
        customerId: 'cust-123',
      });
      expect(transactionResult.isOk()).toBe(true);
      if (!transactionResult.isOk()) throw new Error('Setup failed');

      mockCreateTransactionUseCase.execute.mockResolvedValue(
        ok(transactionResult.value),
      );

      const result = await controller.createTransaction(dto as any);

      expect(result.success).toBe(true);
      expect(result.data!.id).toBe('txn-123');
      expect(result.data!.reference).toBe('ORDER-test');
      expect(mockCreateTransactionUseCase.execute).toHaveBeenCalledWith({
        productId: 'prod-123',
        quantity: 1,
        customerName: 'John Doe',
        customerEmail: 'test@example.com',
        customerPhone: '3001234567',
        customerAddress: 'Calle 123',
        customerCity: 'Bogota',
        customerDepartamento: 'Cundinamarca',
        deliveryAddress: 'Calle 123',
        deliveryCity: 'Bogota',
        deliveryDepartamento: 'Cundinamarca',
        acceptanceToken: 'token_123',
        cardToken: undefined,
        idempotencyKey: undefined,
        ip: undefined,
        cardNumberLast4: undefined,
      });
    });

    it('should return error when use case fails', async () => {
      const dto = {
        productId: 'prod-123',
        quantity: 1,
        customer: {
          name: 'John Doe',
          email: 'test@example.com',
          phone: '3001234567',
          address: 'Calle 123',
          city: 'Bogota',
          departamento: 'Cundinamarca',
        },
        delivery: {
          address: 'Calle 123',
          city: 'Bogota',
          departamento: 'Cundinamarca',
          quantity: 1,
        },
        acceptanceToken: 'token_123',
      };

      mockCreateTransactionUseCase.execute.mockResolvedValue(
        err({ kind: 'product_not_found', message: 'Product not found' }),
      );

      const result = await controller.createTransaction(dto as any);

      expect(result.success).toBe(false);
      expect(result.error!.kind).toBe('product_not_found');
      expect(result.error!.message).toBe('Product not found');
    });
  });

  describe('processPayment', () => {
    it('should return processed transaction', async () => {
      const restoreResult = Transaction.restore({
        id: 'txn-123',
        reference: 'ORDER-test',
        amountInCents: 10000,
        quantity: 1,
        currency: 'COP',
        status: TransactionStatus.APPROVED,
        productId: 'prod-123',
        customerId: 'cust-123',
      });
      expect(restoreResult.isOk()).toBe(true);
      if (!restoreResult.isOk()) throw new Error('Setup failed');

      mockProcessWompiPaymentUseCase.execute.mockResolvedValue(
        ok(restoreResult.value),
      );

      const result = await controller.processPayment('txn-123', {
        transactionId: 'txn-123',
        cardToken: 'card_token_123',
        installments: 1,
      } as any);

      expect(result.success).toBe(true);
      expect(result.data!.id).toBe('txn-123');
      expect(result.data!.status).toBe(TransactionStatus.APPROVED);
    });

    it('should return error when use case fails', async () => {
      mockProcessWompiPaymentUseCase.execute.mockResolvedValue(
        err({ kind: 'transaction_not_found', message: 'Transaction not found' }),
      );

      const result = await controller.processPayment('txn-123', {
        transactionId: 'txn-123',
        cardToken: 'card_token_123',
        installments: 1,
      } as any);

      expect(result.success).toBe(false);
      expect(result.error!.kind).toBe('transaction_not_found');
    });
  });

  describe('getTransaction', () => {
    it('should return transaction when found', async () => {
      const transactionResult = Transaction.create({
        id: 'txn-123',
        reference: 'ORDER-test',
        amountInCents: 10000,
        quantity: 1,
        currency: 'COP',
        status: TransactionStatus.PENDING,
        productId: 'prod-123',
        customerId: 'cust-123',
      });
      expect(transactionResult.isOk()).toBe(true);
      if (!transactionResult.isOk()) throw new Error('Setup failed');

      mockTransactionRepository.findById.mockResolvedValue(ok(transactionResult.value));

      const result = await controller.getTransaction('txn-123');

      expect(result.success).toBe(true);
      expect(result.data!.id).toBe('txn-123');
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
        quantity: 1,
        currency: 'COP',
        status: TransactionStatus.PENDING,
        productId: 'prod-123',
        customerId: 'cust-123',
      });
      expect(transactionResult.isOk()).toBe(true);
      if (!transactionResult.isOk()) throw new Error('Setup failed');

      mockTransactionRepository.findByReference.mockResolvedValue(ok(transactionResult.value));

      const result = await controller.getTransactionByReference('ORDER-test');

      expect(result.success).toBe(true);
      expect(result.data!.reference).toBe('ORDER-test');
    });

    it('should throw NotFoundException when transaction not found', async () => {
      mockTransactionRepository.findByReference.mockResolvedValue(ok(null));

      await expect(
        controller.getTransactionByReference('nonexistent'),
      ).rejects.toThrow();
    });
  });
});
