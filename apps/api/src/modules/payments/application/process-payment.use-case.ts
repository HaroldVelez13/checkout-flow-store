import { Injectable, Inject } from '@nestjs/common';
import { err, ok, Result } from 'neverthrow';
import {
  TRANSACTION_REPOSITORY,
  PRODUCT_REPOSITORY,
  DELIVERY_REPOSITORY,
  CUSTOMER_REPOSITORY,
  WOMPI_GATEWAY,
  TransactionRepository,
  ProductRepository,
  DeliveryRepository,
  CustomerRepository,
  WompiGateway,
} from '../domain/ports.js';
import { Transaction } from '../domain/transaction.js';
import { Product, Stock } from '../domain/product.js';
import { Delivery } from '../domain/delivery.js';

class DomainError extends Error {
  constructor(public readonly kind: string, message: string) {
    super(message);
    this.name = 'DomainError';
  }
}

export interface ProcessPaymentInput {
  transactionId: string;
  wompiGateway: WompiGateway;
}

@Injectable()
export class ProcessWompiPaymentUseCase {
  constructor(
    @Inject(TRANSACTION_REPOSITORY)
    private readonly transactionRepository: TransactionRepository,
    @Inject(PRODUCT_REPOSITORY)
    private readonly productRepository: ProductRepository,
    @Inject(DELIVERY_REPOSITORY)
    private readonly deliveryRepository: DeliveryRepository,
    @Inject(CUSTOMER_REPOSITORY)
    private readonly customerRepository: CustomerRepository,
  ) {}

  async execute(input: ProcessPaymentInput): Promise<Result<Transaction, Error>> {
    // 1. Get transaction
    const transactionResult = await this.transactionRepository.findById(input.transactionId);
    if (transactionResult.isErr()) {
      return err(transactionResult.error);
    }
    const transaction = transactionResult.value;
    if (!transaction) {
      return err(new DomainError('transaction_not_found', 'Transaction not found'));
    }

    // 2. Look up customer for email
    if (!transaction.customerId) {
      return err(new DomainError('customer_not_found', 'Transaction has no customer'));
    }
    const customerResult = await this.customerRepository.findById(transaction.customerId);
    if (customerResult.isErr()) {
      return err(customerResult.error);
    }
    const customer = customerResult.value;

    // 3. Charge via Wompi gateway
    const chargeResult = await input.wompiGateway.charge({
      amountInCents: transaction.amountInCents,
      reference: transaction.reference,
      cardToken: '',
      acceptanceToken: transaction.acceptanceToken ?? '',
      customerEmail: customer?.email ?? '',
    });

    if (chargeResult.isErr()) {
      return err(new DomainError('payment_charge_failed', chargeResult.error.message));
    }

    const wompiResult = chargeResult.value;

    // 4. Handle based on Wompi status
    if (wompiResult.status === 'APPROVED') {
      const approveResult = transaction.approve();
      if (approveResult.isErr()) {
        return err(approveResult.error);
      }
      const approvedTransaction = approveResult.value;

      // Decrease product stock
      const productResult = await this.productRepository.findById(transaction.productId);
      if (productResult.isErr()) {
        return err(productResult.error);
      }
      const product = productResult.value;
      if (!product) {
        return err(new DomainError('product_not_found', 'Product not found'));
      }

      const pricePerUnit = parseInt(product.price.amount, 10);
      const quantity =
        pricePerUnit > 0
          ? Math.round(transaction.amountInCents / pricePerUnit)
          : 0;
      const newStockValue = product.stock.value - quantity;
      const stockResult = Stock.create(newStockValue);
      if (stockResult.isErr()) {
        return err(stockResult.error);
      }

      const updatedProductResult = Product.create({
        id: product.id,
        name: product.name,
        price: product.price,
        stock: stockResult.value,
        version: product.version,
      });
      if (updatedProductResult.isErr()) {
        return err(updatedProductResult.error);
      }

      const saveProductResult = await this.productRepository.save(updatedProductResult.value);
      if (saveProductResult.isErr()) {
        return err(saveProductResult.error);
      }

      // Create delivery
      const deliveryResult = Delivery.create({
        transactionId: approvedTransaction.id,
        customerId: approvedTransaction.customerId ?? '',
        address: customer?.address ?? '',
        city: 'Bogota',
      });
      if (deliveryResult.isErr()) {
        return err(deliveryResult.error);
      }

      const saveDeliveryResult = await this.deliveryRepository.save(deliveryResult.value);
      if (saveDeliveryResult.isErr()) {
        return err(saveDeliveryResult.error);
      }

      const saveTransactionResult = await this.transactionRepository.save(approvedTransaction);
      if (saveTransactionResult.isErr()) {
        return err(saveTransactionResult.error);
      }

      return ok(approvedTransaction);
    }

    if (wompiResult.status === 'DECLINED') {
      const declineResult = transaction.decline();
      if (declineResult.isErr()) {
        return err(declineResult.error);
      }
      const declinedTransaction = declineResult.value;

      const saveResult = await this.transactionRepository.save(declinedTransaction);
      if (saveResult.isErr()) {
        return err(saveResult.error);
      }

      return ok(declinedTransaction);
    }

    if (wompiResult.status === 'FAILED') {
      const failResult = transaction.fail();
      if (failResult.isErr()) {
        return err(failResult.error);
      }
      const failedTransaction = failResult.value;

      const saveResult = await this.transactionRepository.save(failedTransaction);
      if (saveResult.isErr()) {
        return err(saveResult.error);
      }

      return ok(failedTransaction);
    }

    return err(new DomainError('unknown_status', 'Unknown Wompi status'));
  }
}
