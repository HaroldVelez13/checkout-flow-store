import { apiClient, request, ApiError } from '@/shared/api/client.js';
import { ok, type Result } from 'neverthrow';
import type { Product } from '@/features/checkout/application/ports.js';

/**
 * Fetch all products from the API.
 * Normalizes response shapes: plain array, { data: [...] }, or { value: [...] }.
 * Returns a neverthrow Result: ok with product array, or err with ApiError.
 */
export async function getProducts(): Promise<
  Result<Product[], ApiError>
> {
  const result = await request<unknown>(() => apiClient.get('/products'));
  if (result.isErr()) {
    return result as Result<Product[], ApiError>;
  }

  const raw = result.value;
  const list = Array.isArray(raw)
    ? raw
    : Array.isArray((raw as { data?: unknown }).data)
      ? (raw as { data?: unknown }).data
      : Array.isArray((raw as { value?: unknown }).value)
        ? (raw as { value?: unknown }).value
        : [];

  return ok(list as Product[]);
}
