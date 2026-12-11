/**
 * Hook for fetching and managing the product list.
 * Encapsulates the useQuery data access for products.
 * Component is presentational; this hook owns data/side effects.
 */

import { useQuery } from '@tanstack/react-query';
import { getProducts } from '@/features/product/infra/product.api.js';
import { queryKeys } from '@/shared/lib/keys.js';

export interface Product {
  id: string;
  name: string;
  description: string;
  category: string;
  price: string;
  currency: string;
  stock: number;
  imageUrl: string;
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
    retry: false,
    staleTime: 5 * 60 * 1000,
  });
}
