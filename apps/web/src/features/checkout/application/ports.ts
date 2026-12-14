/**
 * Gateway interfaces for the checkout feature domain.
 * These ports define the contracts that infrastructure adapters must implement.
 */

export interface ProductGateway {
  getProducts(): Promise<Product[]>;
}

export interface TransactionGateway {
  createTransaction(input: CreateTransactionInput): Promise<Transaction>;
  processPayment(input: ProcessPaymentInput): Promise<Transaction>;
  getTransactionById(id: string): Promise<Transaction>;
}

export interface WompiGateway {
  getAcceptanceToken(): Promise<string>;
}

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
  customer: {
    name: string;
    email: string;
    phone: string;
    address: string;
    city: string;
    departamento: string;
  };
  delivery: {
    address: string;
    city: string;
    departamento: string;
    quantity: number;
  };
  acceptanceToken: string;
}

export interface ProcessPaymentInput {
  transactionId: string;
  cardToken: string;
  installments: number;
}
