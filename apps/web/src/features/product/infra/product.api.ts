import { apiClient, request, ApiError } from '@/shared/api/client';
import { ok, type Result } from 'neverthrow';

/**
 * Fetch products from the API with pagination and filters.
 * Normalizes response shapes: { data: [...], meta: {...} } or plain array.
 * Returns a neverthrow Result: ok with { products, meta }, or err with ApiError.
 */
export async function getProducts(params?: {
  page?: number;
  limit?: number;
  cat?: string;
  search?: string;
}): Promise<
  Result<{ products: any[]; meta?: any }, ApiError>
> {
  const qs = new URLSearchParams();
  if (params?.page) qs.set('page', String(params.page));
  if (params?.limit) qs.set('limit', String(params.limit));
  if (params?.cat) qs.set('cat', params.cat);
  if (params?.search) qs.set('search', params.search);
  const url = `/products${qs.toString() ? '?' + qs.toString() : ''}`;

  const result = await request<unknown>(() => apiClient.get(url));
  if (result.isErr()) {
    return result as Result<{ products: any[]; meta?: any }, ApiError>;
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
  let meta: any = undefined;
  if (Array.isArray(raw)) {
    list = raw;
  } else if (
    raw &&
    typeof raw === 'object' &&
    Array.isArray((raw as { data?: unknown[] }).data)
  ) {
    list = (raw as { data?: unknown[] }).data!;
    meta = (raw as { meta?: unknown }).meta;
  } else if (
    raw &&
    typeof raw === 'object' &&
    Array.isArray((raw as { value?: unknown[] }).value)
  ) {
    list = (raw as { value?: unknown[] }).value!;
    meta = (raw as { meta?: unknown }).meta;
  }

  return ok({ products: list as any[], meta });
}
