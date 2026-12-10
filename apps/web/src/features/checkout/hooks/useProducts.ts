import { useQuery } from '@tanstack/react-query';
import { apiClient, request } from '@/shared/lib/apiClient.js';
import { queryKeys } from '@/shared/lib/keys.js';

export function useProducts() {
  return useQuery({
    queryKey: queryKeys.products.all,
    queryFn: async () => {
      const result = await request<{ id: string; name: string; price: string; currency: string; stock: number }[]>(() =>
        apiClient.get('/products'),
      );
      if (result.isErr()) throw result.error;
      return result.value;
    },
  });
}
