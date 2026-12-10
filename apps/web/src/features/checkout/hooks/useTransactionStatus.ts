import { useQuery } from '@tanstack/react-query';
import { apiClient, request } from '@/shared/lib/apiClient.js';
import { queryKeys } from '@/shared/lib/keys.js';

export function useTransactionStatus(id: string | null) {
  return useQuery({
    queryKey: queryKeys.transactions.byId(id ?? ''),
    queryFn: async () => {
      const result = await request<{ id: string; reference: string; amountInCents: number; currency: string; status: string; productId: string; customerId?: string }>(() =>
        apiClient.get(`/transactions/${id}`),
      );
      if (result.isErr()) throw result.error;
      return result.value;
    },
    enabled: !!id,
    refetchInterval: 3000,
  });
}
