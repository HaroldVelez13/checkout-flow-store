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
  if (import.meta.env?.DEV) {
    console.debug('[product.api] raw response shape:', {
      isArray: Array.isArray(raw),
      keys: raw && typeof raw === 'object' ? Object.keys(raw) : typeof raw,
      length: Array.isArray(raw) ? raw.length : undefined,
    });
  }

  let list: unknown[] = [];
  if (Array.isArray(raw)) {
    list = raw;
  } else if (
    raw &&
    typeof raw === 'object' &&
    Array.isArray((raw as { data?: unknown[] }).data)
  ) {
    list = (raw as { data?: unknown[] }).data!;
  } else if (
    raw &&
    typeof raw === 'object' &&
    Array.isArray((raw as { value?: unknown[] }).value)
  ) {
    list = (raw as { value?: unknown[] }).value!;
  }

  // Dev guard: if API returned data but we extracted nothing, something is wrong
  if (
    import.meta.env?.DEV &&
    list.length === 0 &&
    raw &&
    typeof raw === 'object' &&
    !Array.isArray(raw)
  ) {
    console.debug('[product.api] extracted empty list from non-empty raw response', raw);
  }

  return ok(list as Product[]);
}
