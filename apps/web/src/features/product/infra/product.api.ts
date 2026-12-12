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

  // `result.value` is the deserialized axios body (unknown API shape); cast to
  // any for runtime shape inspection in this normalization layer.
  const raw = result.value as any;
  if (import.meta.env?.DEV) {
    console.debug('[product.api] raw response:', raw);
  }

  let products: any[] = [];
  let meta: any = undefined;

  // New paginated contract: { success: true, data: { products: [...], meta: {...} } }
  // or wrapped { data: { products: [...], meta } }
  if (
    raw &&
    typeof raw === 'object' &&
    raw.data &&
    typeof raw.data === 'object' &&
    !Array.isArray(raw.data) &&
    Array.isArray(raw.data.products)
  ) {
    products = raw.data.products;
    meta = raw.data.meta ?? meta;
  }
  // Legacy: plain array
  else if (Array.isArray(raw)) {
    products = raw;
    meta = { total: raw.length, page: 1, limit: 12, pages: 1 };
  }
  // Wrapped: { data: [...] }
  else if (
    raw &&
    typeof raw === 'object' &&
    Array.isArray(raw.data)
  ) {
    products = raw.data;
    meta = { total: raw.data.length, page: 1, limit: 12, pages: 1 };
  }

  if (import.meta.env?.DEV) {
    console.debug('[product.api] normalized result:', {
      products: products.length,
      meta,
    });
  }

  return ok({ products, meta });
}
