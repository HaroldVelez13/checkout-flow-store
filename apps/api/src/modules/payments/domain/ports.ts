import { Product } from './product.js';
import { Transaction } from './transaction.js';

export abstract class ProductRepository {
  abstract save(product: Product): Promise<void>;
  abstract findById(id: string): Promise<Product | null>;
}

export abstract class PaymentRepository {
  abstract processPayment(paymentId: string, amount: string): Promise<void>;
}

export abstract class TransactionRepository {
  abstract save(transaction: Transaction): Promise<void>;
  abstract findById(id: string): Promise<Transaction | null>;
  abstract findByReference(reference: string): Promise<Transaction | null>;
}

export const PRODUCT_REPOSITORY = Symbol('PRODUCT_REPOSITORY');
export const PAYMENT_REPOSITORY = Symbol('PAYMENT_REPOSITORY');
export const TRANSACTION_REPOSITORY = Symbol('TRANSACTION_REPOSITORY');
