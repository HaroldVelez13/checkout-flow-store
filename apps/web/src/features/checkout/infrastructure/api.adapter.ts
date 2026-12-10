import type {
  ProductGateway,
  TransactionGateway,
  WompiGateway,
  Product,
  Transaction,
  CreateTransactionInput,
  ProcessPaymentInput,
} from '../application/ports.js';
import { err, ok, Result } from 'neverthrow';
import { apiClient, WompiError } from '@/shared/lib/apiClient.js';

async function request<T>(fn: () => Promise<unknown>): Promise<Result<T, WompiError>> {
  try {
    const response = await fn();
    return ok((response as { data: T }).data);
  } catch (error) {
    if (error instanceof WompiError) {
      return err(error);
    }
    return err(new WompiError('network_error', error instanceof Error ? error.message : 'Network error'));
  }
}

export class ApiProductGateway implements ProductGateway {
  async getProducts(): Promise<Product[]> {
    const result = await request<Product[]>(() => apiClient.get('/products'));
    if (result.isErr()) {
      throw result.error;
    }
    return result.value;
  }
}

export class ApiTransactionGateway implements TransactionGateway {
  async createTransaction(input: CreateTransactionInput): Promise<Transaction> {
    const result = await request<Transaction>(() =>
      apiClient.post('/transactions', input),
    );
    if (result.isErr()) {
      throw result.error;
    }
    return result.value;
  }

  async processPayment(input: ProcessPaymentInput): Promise<Transaction> {
    const result = await request<Transaction>(() =>
      apiClient.post(`/transactions/${input.transactionId}/pay`, {
        cardToken: input.cardToken,
        installments: input.installments,
      }),
    );
    if (result.isErr()) {
      throw result.error;
    }
    return result.value;
  }

  async getTransactionById(id: string): Promise<Transaction> {
    const result = await request<Transaction>(() => apiClient.get(`/transactions/${id}`));
    if (result.isErr()) {
      throw result.error;
    }
    return result.value;
  }
}

export class WompiMerchantsGateway implements WompiGateway {
  async getAcceptanceToken(): Promise<string> {
    const result = await request<{ data?: { acceptance_token?: string } }>(() =>
      apiClient.get('/merchants'),
    );
    if (result.isErr()) {
      throw result.error;
    }
    return result.value.data?.acceptance_token ?? 'pending';
  }
}

export { WompiError };
