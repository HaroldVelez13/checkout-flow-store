import { apiClient, request, ApiError } from '@/shared/api/client.js';
import type { Result } from 'neverthrow';
import type {
  Transaction,
  CreateTransactionInput,
  ProcessPaymentInput,
} from '@/features/checkout/application/ports.js';

/**
 * Create a new transaction (PENDING).
 * Idempotency-Key header is added automatically by the client interceptor.
 */
export async function createTransaction(
  input: CreateTransactionInput,
): Promise<Result<Transaction, ApiError>> {
  const result = await request<Transaction>(() =>
    apiClient.post('/transactions', input),
  );
  return result;
}

/**
 * Process payment for an existing transaction.
 * Idempotency-Key header is added automatically by the client interceptor.
 */
export async function payTransaction(
  transactionId: string,
  input: ProcessPaymentInput,
): Promise<Result<Transaction, ApiError>> {
  const result = await request<Transaction>(() =>
    apiClient.post(`/transactions/${transactionId}/pay`, input),
  );
  return result;
}

/**
 * Fetch a transaction by its reference.
 */
export async function getTransactionByRef(
  reference: string,
): Promise<Result<Transaction, ApiError>> {
  const result = await request<Transaction>(() =>
    apiClient.get(`/transactions/reference/${reference}`),
  );
  return result;
}

/**
 * Fetch a transaction by its ID.
 */
export async function getTransactionById(
  transactionId: string,
): Promise<Result<Transaction, ApiError>> {
  const result = await request<Transaction>(() =>
    apiClient.get(`/transactions/${transactionId}`),
  );
  return result;
}
