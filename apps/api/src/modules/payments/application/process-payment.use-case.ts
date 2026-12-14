import { Injectable, Inject } from '@nestjs/common';
import { err, ok, Result } from 'neverthrow';
import {
  TRANSACTION_REPOSITORY,
  PRODUCT_REPOSITORY,
  DELIVERY_REPOSITORY,
  CUSTOMER_REPOSITORY,
  TransactionRepository,
  ProductRepository,
  DeliveryRepository,
  CustomerRepository,
} from '../domain/ports.js';
import { Transaction } from '../domain/transaction.js';
import { Delivery } from '../domain/delivery.js';
import { IdempotencyService } from '../application/services/idempotency.service.js';
import { WompiService } from '../adapters/out/wompi/wompi.service.js';

class DomainError extends Error {
  constructor(public readonly kind: string, message: string) {
    super(message);
    this.name = 'DomainError';
  }
}

export interface ProcessPaymentInput {
  transactionId: string;
  cardToken?: string;
  idempotencyKey?: string;
}

@Injectable()
export class ProcessWompiPaymentUseCase {
  constructor(
    @Inject(TRANSACTION_REPOSITORY) private readonly transactionRepository: TransactionRepository,
    @Inject(PRODUCT_REPOSITORY) private readonly productRepository: ProductRepository,
    @Inject(DELIVERY_REPOSITORY) private readonly deliveryRepository: DeliveryRepository,
    @Inject(CUSTOMER_REPOSITORY) private readonly customerRepository: CustomerRepository,
    private readonly wompiService: WompiService,
    private readonly idempotency: IdempotencyService,
  ) {}

  async execute(input: ProcessPaymentInput): Promise<Result<Transaction, Error>> {
    const key = input.idempotencyKey ?? `idem-${crypto.randomUUID()}`;
    return this.idempotency.withIdempotency(key, () =>
      this.doProcess(input.transactionId, input.cardToken),
    );
  }

  private async doProcess(
    transactionId: string,
    cardToken?: string,
  ): Promise<Result<Transaction, Error>> {
    const transaction = await this.loadAndValidateTransaction(transactionId);
    if (transaction.isErr()) return transaction as unknown as Result<Transaction, Error>;
    const customer = await this.resolveCustomer(transaction.value);
    if (customer.isErr()) return customer as unknown as Result<Transaction, Error>;
    const chargeResult = await this.callWompiService(
      transaction.value,
      customer.value,
      cardToken,
    );
    if (chargeResult.isErr()) return chargeResult as unknown as Result<Transaction, Error>;
    return this.handleWompiResult(transaction.value, customer.value, chargeResult.value);
  }

  private async loadAndValidateTransaction(transactionId: string): Promise<Result<Transaction, Error>> {
    const result = await this.transactionRepository.findById(transactionId);
    if (result.isErr()) return err(result.error);
    const transaction = result.value;
    if (!transaction) return err(new DomainError('transaction_not_found', 'Transaction not found'));
    if (transaction.status !== 'PENDING') return err(new DomainError('invalid_status', 'Transaction is not in PENDING status'));
    return ok(transaction);
  }

  private async resolveCustomer(transaction: Transaction): Promise<Result<{ email: string; address: string }, Error>> {
    if (!transaction.customerId) return err(new DomainError('customer_not_found', 'Transaction has no customer'));
    const result = await this.customerRepository.findById(transaction.customerId);
    if (result.isErr()) return err(result.error);
    const customer = result.value;
    if (!customer) return err(new DomainError('customer_not_found', 'Customer not found'));
    return ok({ email: customer.email, address: customer.address ?? '' });
  }

  private async callWompiService(
    transaction: Transaction,
    customer: { email: string; address: string },
    cardToken?: string,
  ): Promise<Result<{ status: 'APPROVED' | 'DECLINED' | 'FAILED' }, Error>> {
    const chargeResult = await this.wompiService.chargeTransaction({
      amountInCents: transaction.amountInCents,
      reference: transaction.reference,
      cardToken: cardToken ?? '',
      acceptanceToken: transaction.acceptanceToken ?? '',
      customerEmail: customer.email,
    });
    if (chargeResult.isErr()) return err(new DomainError('payment_charge_failed', chargeResult.error.message));
    return ok(chargeResult.value);
  }

  private async handleWompiResult(
    transaction: Transaction,
    customer: { email: string; address: string },
    wompiResult: { status: 'APPROVED' | 'DECLINED' | 'FAILED' },
  ): Promise<Result<Transaction, Error>> {
    if (wompiResult.status === 'APPROVED') return this.handleApproved(transaction, customer);
    if (wompiResult.status === 'DECLINED') return this.handleDeclined(transaction);
    if (wompiResult.status === 'FAILED') return this.handleFailed(transaction);
    return err(new DomainError('unknown_status', 'Unknown Wompi status'));
  }

  private async handleApproved(
    transaction: Transaction,
    customer: { email: string; address: string },
  ): Promise<Result<Transaction, Error>> {
    const approveResult = transaction.approve();
    if (approveResult.isErr()) return err(approveResult.error);

    // Stock was already decremented at PENDING creation (reserveStock sets
    // stock = stock - qty, reserved_stock = reserved_stock + qty). On APPROVED
    // we confirm the sale by zeroing reserved_stock without touching stock
    // again — this avoids a double decrement. Stock stays at 8 (13 - 5).
    const confirmResult = await this.confirmReservedStock(transaction);
    if (confirmResult.isErr()) return err(confirmResult.error);

    const deliveryResult = Delivery.create({
      transactionId: transaction.id,
      customerId: transaction.customerId ?? '',
      address: customer.address,
      city: 'Bogota',
    });
    if (deliveryResult.isErr()) return err(deliveryResult.error);

    const saveDeliveryResult = await this.deliveryRepository.save(deliveryResult.value);
    if (saveDeliveryResult.isErr()) return err(saveDeliveryResult.error);

    const saveTransactionResult = await this.transactionRepository.save(transaction);
    if (saveTransactionResult.isErr()) return err(saveTransactionResult.error);

    return ok(transaction);
  }

  private async confirmReservedStock(transaction: Transaction): Promise<Result<void, Error>> {
    const productResult = await this.productRepository.findById(transaction.productId);
    if (productResult.isErr()) return err(productResult.error);
    const product = productResult.value;
    if (!product) return err(new Error('Product not found'));
    const pricePerUnit = parseInt(product.price.amount, 10);
    const quantity = pricePerUnit > 0 ? Math.round(transaction.amountInCents / pricePerUnit) : 0;
    if (quantity > 0) {
      // Zero reserved_stock without touching stock (already decremented at PENDING).
      const confirmResult = await this.productRepository.confirmStock(transaction.productId, quantity);
      if (confirmResult.isErr()) return err(confirmResult.error);
    }
    return ok(undefined);
  }

  private async handleDeclined(transaction: Transaction): Promise<Result<Transaction, Error>> {
    const declineResult = transaction.decline();
    if (declineResult.isErr()) return err(declineResult.error);

    const releaseResult = await this.releaseReservedStock(transaction);
    if (releaseResult.isErr()) return err(releaseResult.error);
    const saveResult = await this.transactionRepository.save(transaction);
    if (saveResult.isErr()) return err(saveResult.error);
    return ok(transaction);
  }

  private async handleFailed(transaction: Transaction): Promise<Result<Transaction, Error>> {
    const failResult = transaction.fail();
    if (failResult.isErr()) return err(failResult.error);

    // Release the stock reserved at PENDING creation back to available stock.
    const releaseResult = await this.releaseReservedStock(transaction);
    if (releaseResult.isErr()) return err(releaseResult.error);
    const saveResult = await this.transactionRepository.save(transaction);
    if (saveResult.isErr()) return err(saveResult.error);
    return ok(transaction);
  }

  private async releaseReservedStock(transaction: Transaction): Promise<Result<void, Error>> {
    const productResult = await this.productRepository.findById(transaction.productId);
    if (productResult.isErr()) return err(productResult.error);
    const product = productResult.value;
    if (!product) return err(new Error('Product not found'));
    const pricePerUnit = parseInt(product.price.amount, 10);
    const quantity = pricePerUnit > 0 ? Math.round(transaction.amountInCents / pricePerUnit) : 0;
    if (quantity > 0) {
      const incrementResult = await this.productRepository.incrementStock(transaction.productId, quantity);
      if (incrementResult.isErr()) return err(incrementResult.error);
    }
    return ok(undefined);
  }
}
