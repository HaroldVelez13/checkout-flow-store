import { TransactionMapper } from '../transaction.mapper.js';
import { TransactionOrm } from '../transaction.orm-entity.js';
import { Transaction } from '../../../../domain/transaction.js';
import { TransactionStatus } from '../../../../domain/transaction.js';

describe('TransactionMapper', () => {
  describe('toDomain', () => {
    it('should map a valid ORM entity to a Transaction domain entity', () => {
      const orm = new TransactionOrm();
      orm.id = 'txn-123';
      orm.reference = 'ORDER-test';
      orm.amountInCents = '10000';
      orm.currency = 'COP';
      orm.status = TransactionStatus.PENDING;
      orm.productId = 'prod-123';
      orm.customerId = 'cust-123';
      orm.wompiId = 'wompi-123';
      orm.acceptanceToken = 'token-123';
      orm.quantity = 1;
      orm.version = 1;
      orm.createdAt = new Date('2024-01-01');
      orm.updatedAt = new Date('2024-01-02');
      orm.createdAt = new Date('2024-01-01');
      orm.updatedAt = new Date('2024-01-02');

      const result = TransactionMapper.toDomain(orm);

      expect(result.isOk()).toBe(true);
      if (result.isOk()) {
        expect(result.value.id).toBe('txn-123');
        expect(result.value.reference).toBe('ORDER-test');
        expect(result.value.amountInCents).toBe(10000);
        expect(result.value.currency).toBe('COP');
        expect(result.value.status).toBe(TransactionStatus.PENDING);
        expect(result.value.productId).toBe('prod-123');
        expect(result.value.customerId).toBe('cust-123');
        expect(result.value.wompiId).toBe('wompi-123');
        expect(result.value.acceptanceToken).toBe('token-123');
      }
    });

    it('should map null customerId to undefined', () => {
      const orm = new TransactionOrm();
      orm.id = 'txn-123';
      orm.reference = 'ORDER-test';
      orm.amountInCents = '10000';
      orm.currency = 'COP';
      orm.status = TransactionStatus.PENDING;
      orm.productId = 'prod-123';
      orm.customerId = null;
      orm.wompiId = null;
      orm.acceptanceToken = null;
      orm.quantity = 1;
      orm.version = 1;

      const result = TransactionMapper.toDomain(orm);

      expect(result.isOk()).toBe(true);
      if (result.isOk()) {
        expect(result.value.customerId).toBeUndefined();
        expect(result.value.wompiId).toBeUndefined();
        expect(result.value.acceptanceToken).toBeUndefined();
      }
    });
  });

  describe('toOrm', () => {
    it('should map a Transaction domain entity to an ORM entity', () => {
      const transactionResult = Transaction.create({
        id: 'txn-123',
        reference: 'ORDER-test',
        amountInCents: 10000,
        currency: 'COP',
        status: TransactionStatus.PENDING,
        productId: 'prod-123',
        customerId: 'cust-123',
        wompiId: 'wompi-123',
        acceptanceToken: 'token-123',
        quantity: 1,
      });
      expect(transactionResult.isOk()).toBe(true);
      if (transactionResult.isOk()) {
        const orm = TransactionMapper.toOrm(transactionResult.value);

        expect(orm.id).toBe('txn-123');
        expect(orm.reference).toBe('ORDER-test');
        expect(orm.amountInCents).toBe('10000');
        expect(orm.currency).toBe('COP');
        expect(orm.status).toBe(TransactionStatus.PENDING);
        expect(orm.productId).toBe('prod-123');
        expect(orm.customerId).toBe('cust-123');
        expect(orm.wompiId).toBe('wompi-123');
        expect(orm.acceptanceToken).toBe('token-123');
      }
    });

    it('should map undefined optional fields to null', () => {
      const transactionResult = Transaction.create({
        id: 'txn-123',
        reference: 'ORDER-test',
        amountInCents: 10000,
        currency: 'COP',
        status: TransactionStatus.PENDING,
        productId: 'prod-123',
        quantity: 1,
      });
      expect(transactionResult.isOk()).toBe(true);
      if (transactionResult.isOk()) {
        const orm = TransactionMapper.toOrm(transactionResult.value);

        expect(orm.customerId).toBeNull();
        expect(orm.wompiId).toBeNull();
        expect(orm.acceptanceToken).toBeNull();
      }
    });
  });
});
