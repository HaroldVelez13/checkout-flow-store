import { Injectable, Inject } from '@nestjs/common';
import { err, ok, Result } from 'neverthrow';
import { TRANSACTION_REPOSITORY, PRODUCT_REPOSITORY, DELIVERY_REPOSITORY, CUSTOMER_REPOSITORY, WOMPI_GATEWAY, TransactionRepository, ProductRepository, DeliveryRepository, CustomerRepository, WompiGateway } from '../domain/ports.js';
import { Transaction } from '../domain/transaction.js';
import { Product } from '../domain/product.js';
import { Stock } from '../domain/value-objects/stock.vo.js';
import { Delivery } from '../domain/delivery.js';

class DomainError extends Error {
  constructor(public readonly kind: string, message: string) { super(message); this.name = 'DomainError'; }
}

export interface ProcessPaymentInput {
  transactionId: string;
  wompiGateway: WompiGateway;
}

type CustomerInfo = { email: string; address: string };

@Injectable()
export class ProcessWompiPaymentUseCase {
  constructor(
    @Inject(TRANSACTION_REPOSITORY) private readonly transactionRepository: TransactionRepository,
    @Inject(PRODUCT_REPOSITORY) private readonly productRepository: ProductRepository,
    @Inject(DELIVERY_REPOSITORY) private readonly deliveryRepository: DeliveryRepository,
    @Inject(CUSTOMER_REPOSITORY) private readonly customerRepository: CustomerRepository,
  ) {}

  async execute(input: ProcessPaymentInput): Promise<Result<Transaction, Error>> {
    const transaction = await this.loadAndValidateTransaction(input.transactionId);
    if (transaction.isErr()) return transaction as unknown as Result<Transaction, Error>;
    const customer = await this.resolveCustomer(transaction.value);
    if (customer.isErr()) return customer as unknown as Result<Transaction, Error>;
    const chargeResult = await this.callWompiGateway(transaction.value, customer.value, input.wompiGateway);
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

  private async resolveCustomer(transaction: Transaction): Promise<Result<CustomerInfo, Error>> {
    if (!transaction.customerId) return err(new DomainError('customer_not_found', 'Transaction has no customer'));
    const result = await this.customerRepository.findById(transaction.customerId);
    if (result.isErr()) return err(result.error);
    const customer = result.value;
    return ok({ email: customer?.email ?? '', address: customer?.address ?? '' });
  }

  private async callWompiGateway(transaction: Transaction, customer: CustomerInfo, wompiGateway: WompiGateway): Promise<Result<{ status: 'APPROVED' | 'DECLINED' | 'FAILED' }, Error>> {
    const chargeResult = await wompiGateway.charge({ amountInCents: transaction.amountInCents, reference: transaction.reference, cardToken: '', acceptanceToken: transaction.acceptanceToken ?? '', customerEmail: customer.email });
    if (chargeResult.isErr()) return err(new DomainError('payment_charge_failed', chargeResult.error.message));
    return ok(chargeResult.value);
  }

  private async handleWompiResult(transaction: Transaction, customer: CustomerInfo, wompiResult: { status: 'APPROVED' | 'DECLINED' | 'FAILED' }): Promise<Result<Transaction, Error>> {
    if (wompiResult.status === 'APPROVED') return this.handleApproved(transaction, customer);
    if (wompiResult.status === 'DECLINED') return this.handleDeclined(transaction);
    if (wompiResult.status === 'FAILED') return this.handleFailed(transaction);
    return err(new DomainError('unknown_status', 'Unknown Wompi status'));
  }

  private async handleApproved(transaction: Transaction, customer: CustomerInfo): Promise<Result<Transaction, Error>> {
    const approveResult = transaction.approve();
    if (approveResult.isErr()) return err(approveResult.error);
    const approvedTransaction = approveResult.value;
    const productResult = await this.productRepository.findById(transaction.productId);
    if (productResult.isErr()) return err(productResult.error);
    const product = productResult.value;
    if (!product) return err(new DomainError('product_not_found', 'Product not found'));
    const pricePerUnit = parseInt(product.price.amount, 10);
    const quantity = pricePerUnit > 0 ? Math.round(transaction.amountInCents / pricePerUnit) : 0;
    const newStockValue = product.stock.value - quantity;
    const stockResult = Stock.create(newStockValue, product.stock.reservedStock);
    if (stockResult.isErr()) return err(stockResult.error);
    const updatedProductResult = Product.create({ id: product.id, name: product.name, price: product.price, stock: stockResult.value, version: product.version });
    if (updatedProductResult.isErr()) return err(updatedProductResult.error);
    const saveProductResult = await this.productRepository.save(updatedProductResult.value);
    if (saveProductResult.isErr()) return err(saveProductResult.error);
    const deliveryResult = Delivery.create({ transactionId: approvedTransaction.id, customerId: approvedTransaction.customerId ?? '', address: customer.address, city: 'Bogota' });
    if (deliveryResult.isErr()) return err(deliveryResult.error);
    const saveDeliveryResult = await this.deliveryRepository.save(deliveryResult.value);
    if (saveDeliveryResult.isErr()) return err(saveDeliveryResult.error);
    const saveTransactionResult = await this.transactionRepository.save(approvedTransaction);
    if (saveTransactionResult.isErr()) return err(saveTransactionResult.error);
    return ok(approvedTransaction);
  }

  private async handleDeclined(transaction: Transaction): Promise<Result<Transaction, Error>> {
    const declineResult = transaction.decline();
    if (declineResult.isErr()) return err(declineResult.error);
    const declinedTransaction = declineResult.value;
    const saveResult = await this.transactionRepository.save(declinedTransaction);
    if (saveResult.isErr()) return err(saveResult.error);
    return ok(declinedTransaction);
  }

  private async handleFailed(transaction: Transaction): Promise<Result<Transaction, Error>> {
    const failResult = transaction.fail();
    if (failResult.isErr()) return err(failResult.error);
    const failedTransaction = failResult.value;
    const saveResult = await this.transactionRepository.save(failedTransaction);
    if (saveResult.isErr()) return err(saveResult.error);
    return ok(failedTransaction);
  }
}
