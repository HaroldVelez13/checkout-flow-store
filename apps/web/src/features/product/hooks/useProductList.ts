/**
 * Hook for fetching and managing the product list.
 * Encapsulates the useQuery data access for products.
 * Component is presentational; this hook owns data/side effects.
 */

import { useQuery } from '@tanstack/react-query';
import { getProducts } from '@/features/product/infra/product.api';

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

export interface ProductListResult {
  products: Product[];
  meta?: {
    total: number;
    page: number;
    limit: number;
    pages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}

export interface UseProductListParams {
  page?: number;
  limit?: number;
  cat?: string;
  search?: string;
}

export function useProductList(params?: UseProductListParams) {
  return useQuery({
    queryKey: ['products', params?.page, params?.limit, params?.cat, params?.search],
    queryFn: async () => {
      const result = await getProducts(params);
      if (result.isErr()) throw result.error;
      return result.value as ProductListResult;
    },
    retry: false,
    staleTime: 5 * 60 * 1000,
  });
}
