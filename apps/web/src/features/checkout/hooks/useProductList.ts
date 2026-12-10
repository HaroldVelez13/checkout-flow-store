/**
 * Hook for fetching and managing the product list.
 * Encapsulates the useProducts query logic and loading/error states.
 */

import { useQuery } from '@tanstack/react-query';
import { getProducts } from '@/features/product/infra/product.api.js';
import { queryKeys } from '@/shared/lib/keys.js';

export interface Product {
  id: string;
  name: string;
  price: string;
  currency: string;
  stock: number;
  version: number;
}

export function useProductList() {
  return useQuery({
    queryKey: queryKeys.products.all,
    queryFn: async () => {
      const result = await getProducts();
      if (result.isErr()) throw result.error;
      return result.value as Product[];
    },
  });
}
