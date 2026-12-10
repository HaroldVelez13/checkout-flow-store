import { getProducts } from '@/features/product/infra/product.api.js';
import {
  createTransaction,
  payTransaction,
  getTransactionByRef,
} from '@/features/checkout/infra/transaction.api.js';
import { apiClient, request } from '@/shared/api/client.js';
import type {
  Product,
  Transaction,
  CreateTransactionInput,
  ProcessPaymentInput,
} from '@/features/checkout/application/ports.js';
import { err, ok, Result } from 'neverthrow';

/**
 * Backward-compatible barrel: re-exports the new split API modules
 * under the legacy `api` namespace shape used by older components.
 */
export const api = {
  getProducts: (): Promise<Result<Product[], Error>> =>
    getProducts().then((r) => (r.isErr() ? err(r.error as Error) : ok(r.value))),

  getProduct: (id: string): Promise<Result<Product, Error>> =>
    request<Product>(() => apiClient.get(`/products/${id}`)),

  createTransaction: (
    input: CreateTransactionInput,
  ): Promise<Result<Transaction, Error>> =>
    createTransaction(input).then((r) =>
      r.isErr() ? err(r.error as Error) : ok(r.value),
    ),

  processPayment: (
    input: ProcessPaymentInput,
  ): Promise<Result<Transaction, Error>> =>
    payTransaction(input.transactionId, input).then((r) =>
      r.isErr() ? err(r.error as Error) : ok(r.value),
    ),

  getTransaction: (id: string): Promise<Result<Transaction, Error>> =>
    request<Transaction>(() => apiClient.get(`/transactions/${id}`)),
};

export type { Product, Transaction, CreateTransactionInput, ProcessPaymentInput };

export { getProducts, createTransaction, payTransaction, getTransactionByRef };
