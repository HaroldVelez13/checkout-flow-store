import { Product } from './product.js';
import { Transaction } from './transaction.js';
import { Customer } from './customer.js';
import { Delivery } from './delivery.js';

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

export abstract class CustomerRepository {
  abstract save(customer: Customer): Promise<void>;
  abstract findById(id: string): Promise<Customer | null>;
  abstract findByEmail(email: string): Promise<Customer | null>;
}

export abstract class DeliveryRepository {
  abstract save(delivery: Delivery): Promise<void>;
  abstract findById(id: string): Promise<Delivery | null>;
  abstract findByTransactionId(transactionId: string): Promise<Delivery | null>;
}

export const PRODUCT_REPOSITORY = Symbol('PRODUCT_REPOSITORY');
export const PAYMENT_REPOSITORY = Symbol('PAYMENT_REPOSITORY');
export const TRANSACTION_REPOSITORY = Symbol('TRANSACTION_REPOSITORY');
export const CUSTOMER_REPOSITORY = Symbol('CUSTOMER_REPOSITORY');
export const DELIVERY_REPOSITORY = Symbol('DELIVERY_REPOSITORY');
