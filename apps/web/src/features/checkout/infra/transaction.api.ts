import { apiClient, request, ApiError } from '@/shared/api/client';
import { err, ok } from 'neverthrow';
import type { Result } from 'neverthrow';
import type {
  Transaction,
  CreateTransactionInput,
  ProcessPaymentInput,
} from '@/features/checkout/application/ports';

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
  if (result.isErr()) return result;
  // Backend returns { success: true, data: { id, ... } }; ensure id is
  // extracted from the envelope so callers always get a defined transaction id.
  const raw = result.value as unknown as { data?: Transaction };
  const txn = raw?.data ?? (result.value as Transaction);
  if (!txn || !txn.id) {
    return err(new ApiError('validation_error', 'Transaction id is undefined'));
  }
  return ok(txn);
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

/**
 * Fetch a Wompi acceptance token from the backend.
 */
export async function getAcceptanceToken(): Promise<Result<string, ApiError>> {
  const result = await request<{ acceptance_token: string; permalink: string }>(
    () => apiClient.get('/wompi/acceptance-token'),
  );
  return result.map((r) => r.acceptance_token);
}
