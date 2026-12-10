import { err, ok, Result } from 'neverthrow';

const API_BASE = import.meta.env.VITE_API_URL ?? 'http://localhost:3000';

class ApiError extends Error {
  readonly kind: string;
  constructor(kind: string, message: string) {
    super(message);
    this.name = 'ApiError';
    this.kind = kind;
  }
}

async function request<T>(
  path: string,
  options: RequestInit = {},
): Promise<Result<T, Error>> {
  try {
    const response = await fetch(`${API_BASE}${path}`, {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    });

    if (!response.ok) {
      const body = (await response.json().catch(() => ({}))) as {
        error?: { kind?: string; message?: string };
      };
      return err(
        new ApiError(
          body.error?.kind ?? 'request_failed',
          body.error?.message ?? `Request failed with status ${response.status}`,
        ),
      );
    }

    const data = (await response.json()) as T;
    return ok(data);
  } catch (error) {
    return err(
      new ApiError(
        'network_error',
        error instanceof Error ? error.message : 'Network error',
      ),
    );
  }
}

export interface Product {
  id: string;
  name: string;
  price: string;
  currency: string;
  stock: number;
  version: number;
}

export interface Transaction {
  id: string;
  reference: string;
  amountInCents: number;
  currency: string;
  status: string;
  productId: string;
  customerId: string | undefined;
  createdAt: string;
  updatedAt: string;
}

export interface CreateTransactionInput {
  productId: string;
  quantity: number;
  customerEmail: string;
  customerName: string;
  acceptanceToken: string;
}

export interface ProcessPaymentInput {
  transactionId: string;
  cardToken: string;
  installments: number;
}

export const api = {
  getProducts: (): Promise<Result<Product[], Error>> =>
    request<Product[]>('/products'),

  getProduct: (id: string): Promise<Result<Product, Error>> =>
    request<Product>(`/products/${id}`),

  createTransaction: (
    input: CreateTransactionInput,
  ): Promise<Result<Transaction, Error>> =>
    request<Transaction>('/transactions', {
      method: 'POST',
      body: JSON.stringify(input),
    }),

  processPayment: (
    input: ProcessPaymentInput,
  ): Promise<Result<Transaction, Error>> =>
    request<Transaction>(`/transactions/${input.transactionId}/pay`, {
      method: 'POST',
      body: JSON.stringify({
        cardToken: input.cardToken,
        installments: input.installments,
      }),
    }),

  getTransaction: (id: string): Promise<Result<Transaction, Error>> =>
    request<Transaction>(`/transactions/${id}`),
};
