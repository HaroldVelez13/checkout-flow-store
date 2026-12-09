import { Injectable, Inject } from '@nestjs/common';
import { err, ok, Result } from 'neverthrow';
import {
  PRODUCT_REPOSITORY,
  CUSTOMER_REPOSITORY,
  TRANSACTION_REPOSITORY,
  ProductRepository,
  CustomerRepository,
  TransactionRepository,
} from '../domain/ports.js';
import { Product } from '../domain/product.js';
import { Customer } from '../domain/customer.js';
import { Transaction } from '../domain/transaction.js';

class DomainError extends Error {
  constructor(public readonly kind: string, message: string) {
    super(message);
    this.name = 'DomainError';
  }
}

export interface CreateTransactionInput {
  productId: string;
  quantity: number;
  customerEmail: string;
  customerName: string;
  acceptanceToken: string;
  cardToken?: string;
}

@Injectable()
export class CreateTransactionUseCase {
  constructor(
    @Inject(PRODUCT_REPOSITORY)
    private readonly productRepository: ProductRepository,
    @Inject(CUSTOMER_REPOSITORY)
    private readonly customerRepository: CustomerRepository,
    @Inject(TRANSACTION_REPOSITORY)
    private readonly transactionRepository: TransactionRepository,
  ) {}

  async execute(input: CreateTransactionInput): Promise<Result<Transaction, Error>> {
    // 1. Find product
    const productResult = await this.productRepository.findById(input.productId);
    if (productResult.isErr()) {
      return err(productResult.error);
    }
    const product = productResult.value;
    if (!product) {
      return err(new DomainError('product_not_found', 'Product not found'));
    }

    // 2. Check stock availability
    const stockCheck = product.stock.checkAvailable(input.quantity);
    if (stockCheck.isErr()) {
      return err(stockCheck.error);
    }

    // 3. Find or create customer
    const customerResult = await this.customerRepository.findByEmail(input.customerEmail);
    if (customerResult.isErr()) {
      return err(customerResult.error);
    }
    let customer = customerResult.value;

    if (!customer) {
      const createCustomerResult = Customer.create({
        email: input.customerEmail,
        name: input.customerName,
      });
      if (createCustomerResult.isErr()) {
        return err(createCustomerResult.error);
      }
      customer = createCustomerResult.value;

      const saveCustomerResult = await this.customerRepository.save(customer);
      if (saveCustomerResult.isErr()) {
        return err(saveCustomerResult.error);
      }
    }

    // 4. Create transaction in PENDING
    const amountInCents = parseInt(product.price.amount, 10) * input.quantity;
    const reference = `ORDER-${crypto.randomUUID()}`;

    const transactionResult = Transaction.create({
      reference,
      amountInCents,
      currency: product.price.currency,
      productId: product.id,
      customerId: customer.id,
      acceptanceToken: input.acceptanceToken,
    });
    if (transactionResult.isErr()) {
      return err(transactionResult.error);
    }
    const transaction = transactionResult.value;

    // 5. Save transaction
    const saveTransactionResult = await this.transactionRepository.save(transaction);
    if (saveTransactionResult.isErr()) {
      return err(saveTransactionResult.error);
    }

    // 6. Reserve stock (persist product)
    const saveProductResult = await this.productRepository.save(product);
    if (saveProductResult.isErr()) {
      return err(saveProductResult.error);
    }

    return ok(transaction);
  }
}
