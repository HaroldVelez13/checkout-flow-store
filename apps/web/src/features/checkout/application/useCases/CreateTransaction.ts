/**
 * CreateTransaction use case.
 * Orchestrates creating a transaction via the TransactionGateway.
 */
import type { TransactionGateway, Transaction, CreateTransactionInput } from '../ports.js';

export class CreateTransactionUseCase {
  private readonly transactionGateway: TransactionGateway;

  constructor(transactionGateway: TransactionGateway) {
    this.transactionGateway = transactionGateway;
  }

  async execute(input: CreateTransactionInput): Promise<Transaction> {
    return this.transactionGateway.createTransaction(input);
  }
}
