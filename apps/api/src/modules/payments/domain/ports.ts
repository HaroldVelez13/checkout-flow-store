import { Product } from './product.js';
import { Transaction } from './transaction.js';
import { Customer } from './customer.js';
import { Delivery } from './delivery.js';
import { err, ok, Result } from 'neverthrow';

export interface WompiResult {
  id: string;
  status: 'APPROVED' | 'DECLINED' | 'FAILED';
}

export interface WompiError {
  kind: string;
  message: string;
}

export abstract class WompiGateway {
  abstract charge(cmd: {
    amountInCents: number;
    reference: string;
    cardToken: string;
    acceptanceToken: string;
    customerEmail: string;
  }): Promise<Result<WompiResult, WompiError>>;
}

export interface ProductPaginationMeta {
  total: number;
  page: number;
  limit: number;
  pages: number;
  hasNext: boolean;
  hasPrev: boolean;
}

export abstract class ProductRepository {
  abstract save(product: Product): Promise<Result<void, Error>>;
  abstract findById(id: string): Promise<Result<Product | null, Error>>;
  abstract findAll(params?: {
    page?: number;
    limit?: number;
    cat?: string;
    search?: string;
  }): Promise<Result<{ data: Product[]; meta: ProductPaginationMeta }, Error>>;
  abstract count(): Promise<Result<number, Error>>;
  abstract decrementStock(productId: string, quantity: number): Promise<Result<void, Error>>;
  abstract incrementStock(productId: string, quantity: number): Promise<Result<void, Error>>;
  abstract confirmStock(productId: string, quantity: number): Promise<Result<void, Error>>;
  abstract atomicReserveStock(productId: string, quantity: number, version: number): Promise<Result<void, Error>>;
}

export abstract class PaymentRepository {
  abstract processPayment(paymentId: string, amount: string): Promise<void>;
}

export abstract class TransactionRepository {
  abstract save(transaction: Transaction): Promise<Result<void, Error>>;
  abstract findById(id: string): Promise<Result<Transaction | null, Error>>;
  abstract findByReference(reference: string): Promise<Result<Transaction | null, Error>>;
}

export abstract class CustomerRepository {
  abstract save(customer: Customer): Promise<Result<void, Error>>;
  abstract findById(id: string): Promise<Result<Customer | null, Error>>;
  abstract findByEmail(email: string): Promise<Result<Customer | null, Error>>;
}

export abstract class DeliveryRepository {
  abstract save(delivery: Delivery): Promise<Result<void, Error>>;
  abstract findById(id: string): Promise<Result<Delivery | null, Error>>;
  abstract findByTransactionId(transactionId: string): Promise<Result<Delivery | null, Error>>;
}

export const PRODUCT_REPOSITORY = Symbol('PRODUCT_REPOSITORY');
export const PAYMENT_REPOSITORY = Symbol('PAYMENT_REPOSITORY');
export const TRANSACTION_REPOSITORY = Symbol('TRANSACTION_REPOSITORY');
export const CUSTOMER_REPOSITORY = Symbol('CUSTOMER_REPOSITORY');
export const DELIVERY_REPOSITORY = Symbol('DELIVERY_REPOSITORY');
export const API_IDEMPOTENCY_REPOSITORY = Symbol('API_IDEMPOTENCY_REPOSITORY');
export const WOMPI_GATEWAY = Symbol('WOMPI_GATEWAY');
