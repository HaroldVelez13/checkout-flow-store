/**
 * ProcessPayment use case.
 * Orchestrates processing a payment via the TransactionGateway.
 */
import type { TransactionGateway, Transaction, ProcessPaymentInput } from '../ports.js';

export class ProcessPaymentUseCase {
  private readonly transactionGateway: TransactionGateway;

  constructor(transactionGateway: TransactionGateway) {
    this.transactionGateway = transactionGateway;
  }

  async execute(input: ProcessPaymentInput): Promise<Transaction> {
    return this.transactionGateway.processPayment(input);
  }
}
