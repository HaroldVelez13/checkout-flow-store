import { apiClient, request, ApiError } from '@/shared/api/client.js';
import type { Result } from 'neverthrow';
import type { Product } from '@/features/checkout/application/ports.js';

/**
 * Fetch all products from the API.
 * Returns a neverthrow Result: ok with product array, or err with ApiError.
 */
export async function getProducts(): Promise<
  Result<Product[], ApiError>
> {
  const result = await request<Product[]>(() => apiClient.get('/products'));
  return result;
}
