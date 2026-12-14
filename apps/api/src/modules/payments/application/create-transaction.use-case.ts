import { Injectable, Inject } from '@nestjs/common';
import { err, ok, Result } from 'neverthrow';
import {
  PRODUCT_REPOSITORY,
  CUSTOMER_REPOSITORY,
  TRANSACTION_REPOSITORY,
  DELIVERY_REPOSITORY,
  ProductRepository,
  CustomerRepository,
  TransactionRepository,
  DeliveryRepository,
} from '../domain/ports.js';
import { Customer } from '../domain/customer.js';
import { Transaction } from '../domain/transaction.js';
import { Delivery } from '../domain/delivery.js';
import { calculateAmountInCents } from './fees.js';
import { AntiFraudService } from '../adapters/out/persistence/anti-fraud.service.js';
import { IdempotencyService } from '../application/services/idempotency.service.js';

class DomainError extends Error {
  constructor(public readonly kind: string, message: string) {
    super(message);
    this.name = 'DomainError';
  }
}

export interface CreateTransactionInput {
  productId: string;
  quantity: number;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  customerAddress: string;
  customerCity: string;
  customerDepartamento: string;
  deliveryAddress: string;
  deliveryCity: string;
  deliveryDepartamento: string;
  acceptanceToken: string;
  cardToken?: string;
  reference?: string;
  idempotencyKey?: string;
  ip?: string;
  cardNumberLast4?: string;
}

const MAX_AMOUNT_CENTS = 200_000_000;

@Injectable()
export class CreateTransactionUseCase {
  constructor(
    @Inject(PRODUCT_REPOSITORY) private readonly productRepository: ProductRepository,
    @Inject(CUSTOMER_REPOSITORY) private readonly customerRepository: CustomerRepository,
    @Inject(TRANSACTION_REPOSITORY) private readonly transactionRepository: TransactionRepository,
    @Inject(DELIVERY_REPOSITORY) private readonly deliveryRepository: DeliveryRepository,
    private readonly antiFraud: AntiFraudService,
    private readonly idempotency: IdempotencyService,
  ) {}

  async execute(input: CreateTransactionInput): Promise<Result<Transaction, Error>> {
    const key = input.idempotencyKey ?? `idem-${crypto.randomUUID()}`;
    return this.idempotency.withIdempotency(key, () => this.doCreate(input));
  }

  private async doCreate(input: CreateTransactionInput): Promise<Result<Transaction, Error>> {
    // 1. Find product
    const productResult = await this.productRepository.findById(input.productId);
    if (productResult.isErr()) return err(productResult.error);
    const product = productResult.value;
    if (!product) {
      return err(new DomainError('product_not_found', 'Product not found'));
    }
    if (product.stock.value < input.quantity) {
      return err(new DomainError('insufficient_stock', 'Insufficient stock available'));
    }

    // 2. Calculate amount with fees
    const amountInCents = calculateAmountInCents(parseInt(product.price.amount, 10), input.quantity);
    if (amountInCents > MAX_AMOUNT_CENTS) {
      return err(new DomainError('amount_exceeded', 'Monto supera el máximo permitido'));
    }

    // 3. Fraud check
    const fraud = this.antiFraud.check({
      ip: input.ip ?? 'unknown',
      amount: amountInCents,
      productId: input.productId,
      quantity: input.quantity,
      cardNumberLast4: input.cardNumberLast4 ?? 'unknown',
    });
    if (fraud.isErr()) {
      return fraud as unknown as Result<Transaction, Error>;
    }

    // 4. Resolve or create customer
    const customer = await this.resolveOrCreateCustomer(input);
    if (customer.isErr()) {
      return customer as unknown as Result<Transaction, Error>;
    }

    // 5. Check duplicate reference
    const reference = input.reference ?? `ORDER-${crypto.randomUUID()}`;
    const dup = await this.checkDuplicateReference(reference);
    if (dup.isErr()) {
      return dup as unknown as Result<Transaction, Error>;
    }

    // 6. Atomic reserve stock with optimistic locking (version check)
    const reserved = await this.productRepository.atomicReserveStock(
      input.productId,
      input.quantity,
      product.version,
    );
    if (reserved.isErr()) {
      return reserved as unknown as Result<Transaction, Error>;
    }

    // 7. Create and save transaction first (for FK constraint on delivery)
    const txnResult = Transaction.create({
      reference,
      amountInCents,
      quantity: input.quantity,
      currency: 'COP',
      productId: input.productId,
      customerId: customer.value.id,
      acceptanceToken: input.acceptanceToken,
    });
    if (txnResult.isErr()) {
      return txnResult as unknown as Result<Transaction, Error>;
    }
    const txn = txnResult.value;

    const savedTxn = await this.transactionRepository.save(txn);
    if (savedTxn.isErr()) {
      return savedTxn as unknown as Result<Transaction, Error>;
    }

    // 8. Create and save delivery linked to transaction
    const delivery = await this.createAndSaveDelivery(
      customer.value,
      input,
      txn.id,
    );
    if (delivery.isErr()) {
      return delivery as unknown as Result<Transaction, Error>;
    }

    return ok(txn);
  }

  private async resolveOrCreateCustomer(input: CreateTransactionInput): Promise<Result<Customer, Error>> {
    const found = await this.customerRepository.findByEmail(input.customerEmail);
    if (found.isErr()) return err(found.error);
    let customer = found.value;
    if (!customer) {
      const created = Customer.create({
        email: input.customerEmail,
        name: input.customerName,
        phone: input.customerPhone,
        address: input.customerAddress,
        city: input.customerCity,
        departamento: input.customerDepartamento,
      });
      if (created.isErr()) return err(created.error);
      customer = created.value;
      const saved = await this.customerRepository.save(customer);
      if (saved.isErr()) return err(saved.error);
    }
    return ok(customer);
  }

  private async checkDuplicateReference(reference: string): Promise<Result<void, Error>> {
    const existing = await this.transactionRepository.findByReference(reference);
    if (existing.isErr()) return err(existing.error);
    if (existing.value) {
      return err(new DomainError('duplicate_reference', 'A transaction with this reference already exists'));
    }
    return ok(undefined);
  }

  private async createAndSaveDelivery(
    customer: Customer,
    input: CreateTransactionInput,
    transactionId: string,
  ): Promise<Result<Delivery, Error>> {
    const deliveryResult = Delivery.create({
      transactionId,
      customerId: customer.id,
      address: input.deliveryAddress,
      city: input.deliveryCity,
      departamento: input.deliveryDepartamento,
      quantity: input.quantity,
    });
    if (deliveryResult.isErr()) return err(deliveryResult.error);
    const saved = await this.deliveryRepository.save(deliveryResult.value);
    if (saved.isErr()) return err(saved.error);
    return ok(deliveryResult.value);
  }
}
