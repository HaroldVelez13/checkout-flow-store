import { err, ok, Result } from 'neverthrow';
import { TransactionOrm } from './transaction.orm-entity.js';
import { Transaction } from '../../../domain/transaction.js';

export class TransactionMapper {
  static toDomain(orm: TransactionOrm): Result<Transaction, Error> {
    return Transaction.restore({
      id: orm.id,
      reference: orm.reference,
      amountInCents: parseInt(orm.amountInCents, 10),
      quantity: orm.quantity,
      currency: orm.currency,
      status: orm.status,
      productId: orm.productId,
      customerId: orm.customerId ?? undefined,
      wompiId: orm.wompiId ?? undefined,
      acceptanceToken: orm.acceptanceToken ?? undefined,
      createdAt: orm.createdAt,
      updatedAt: orm.updatedAt,
    });
  }

  static toOrm(domain: Transaction): TransactionOrm {
    const orm = new TransactionOrm();
    orm.id = domain.id;
    orm.reference = domain.reference;
    orm.amountInCents = String(domain.amountInCents);
    orm.quantity = domain.quantity;
    orm.currency = domain.currency;
    orm.status = domain.status;
    orm.productId = domain.productId;
    orm.customerId = domain.customerId ?? null;
    orm.wompiId = domain.wompiId ?? null;
    orm.acceptanceToken = domain.acceptanceToken ?? null;
    return orm;
  }
}
