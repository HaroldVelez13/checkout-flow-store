import { useQuery } from '@tanstack/react-query';
import { getTransactionById } from '@/features/checkout/infra/transaction.api.js';
import { queryKeys } from '@/shared/lib/keys.js';

export function useTransactionStatus(id: string | null) {
  return useQuery({
    queryKey: queryKeys.transactions.byId(id ?? ''),
    queryFn: async () => {
      const result = await getTransactionById(id ?? '');
      if (result.isErr()) throw result.error;
      return result.value as {
        id: string;
        reference: string;
        amountInCents: number;
        currency: string;
        status: string;
        productId: string;
        customerId?: string;
      };
    },
    enabled: !!id,
    refetchInterval: 3000,
  });
}
