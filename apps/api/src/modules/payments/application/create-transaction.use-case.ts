import { Injectable, Inject } from '@nestjs/common';
import { DataSource, QueryFailedError } from 'typeorm';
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
import { Money } from '../domain/value-objects/money.vo.js';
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

type ProductRow = { id: string; name: string; price: number; stock: number; version: number };

const MAX_AMOUNT_CENTS = 200_000_000;

@Injectable()
export class CreateTransactionUseCase {
  constructor(
    @Inject(PRODUCT_REPOSITORY) private readonly productRepository: ProductRepository,
    @Inject(CUSTOMER_REPOSITORY) private readonly customerRepository: CustomerRepository,
    @Inject(TRANSACTION_REPOSITORY) private readonly transactionRepository: TransactionRepository,
    @Inject(DELIVERY_REPOSITORY) private readonly deliveryRepository: DeliveryRepository,
    private readonly dataSource: DataSource,
    private readonly antiFraud: AntiFraudService,
    private readonly idempotency: IdempotencyService,
  ) {}

  async execute(input: CreateTransactionInput): Promise<Result<Transaction, Error>> {
    const key = input.idempotencyKey ?? `idem-${crypto.randomUUID()}`;
    return this.idempotency.withIdempotency(key, () => this.doCreate(input));
  }

  private async doCreate(input: CreateTransactionInput): Promise<Result<Transaction, Error>> {
    const qr = this.dataSource.createQueryRunner();
    await qr.connect();
    await qr.startTransaction();
    try {
      const product = await this.lockAndValidateProduct(qr, input.productId, input.quantity);
      if (product.isErr()) {
        await qr.rollbackTransaction();
        return product as unknown as Result<Transaction, Error>;
      }

      const amountInCents = product.value.price * input.quantity;
      if (amountInCents > MAX_AMOUNT_CENTS) {
        await qr.rollbackTransaction();
        return err(
          new DomainError('amount_exceeded', 'Monto supera el máximo permitido'),
        );
      }

      const fraud = this.antiFraud.check({
        ip: input.ip ?? 'unknown',
        amount: amountInCents,
        productId: input.productId,
        quantity: input.quantity,
        cardNumberLast4: input.cardNumberLast4 ?? 'unknown',
      });
      if (fraud.isErr()) {
        await qr.rollbackTransaction();
        return fraud as unknown as Result<Transaction, Error>;
      }

      const customer = await this.resolveOrCreateCustomer(input);
      if (customer.isErr()) {
        await qr.rollbackTransaction();
        return customer as unknown as Result<Transaction, Error>;
      }

      const reference = input.reference ?? `ORDER-${crypto.randomUUID()}`;
      const dup = await this.checkDuplicateReference(reference);
      if (dup.isErr()) {
        await qr.rollbackTransaction();
        return dup as unknown as Result<Transaction, Error>;
      }

      const reserved = await this.reserveStock(qr, input.productId, input.quantity, product.value.version);
      if (reserved.isErr()) {
        await qr.rollbackTransaction();
        return reserved as unknown as Result<Transaction, Error>;
      }

      const delivery = await this.createAndSaveDelivery(
        customer.value,
        input,
      );
      if (delivery.isErr()) {
        await qr.rollbackTransaction();
        return delivery as unknown as Result<Transaction, Error>;
      }

      const txn = await this.createAndSaveTransaction(
        product.value.price,
        customer.value,
        input,
        reference,
        amountInCents,
      );
      if (txn.isErr()) {
        await qr.rollbackTransaction();
        return txn;
      }

      await qr.commitTransaction();
      return ok(txn.value);
    } catch (error) {
      await qr.rollbackTransaction();
      if (error instanceof QueryFailedError) {
        if ((error as any).code === '23505') {
          return err(new DomainError('duplicate_reference', 'Duplicate reference detected'));
        }
        return err(new DomainError('query_failed', `Database error: ${error.message}`));
      }
      return err(
        new DomainError('unknown', error instanceof Error ? error.message : String(error)),
      );
    } finally {
      await qr.release();
    }
  }

  private async lockAndValidateProduct(
    qr: any,
    productId: string,
    quantity: number,
  ): Promise<Result<ProductRow, Error>> {
    const rows: ProductRow[] = await qr.query(
      'SELECT id, name, price, stock, version FROM products WHERE id = $1 FOR UPDATE',
      [productId],
    );
    if (!rows || rows.length === 0) {
      return err(new DomainError('product_not_found', 'Product not found'));
    }
    const row = rows[0];
    if (row.stock < quantity) {
      return err(new DomainError('insufficient_stock', 'Insufficient stock available'));
    }
    return ok(row);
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

  private async reserveStock(
    qr: any,
    productId: string,
    quantity: number,
    version: number,
  ): Promise<Result<void, Error>> {
    const updateResult = await qr.query(
      'UPDATE products SET stock = stock - $1, "reservedStock" = "reservedStock" + $1, version = version + 1 WHERE id = $2 AND stock >= $3 AND version = $4 RETURNING *',
      [quantity, productId, quantity, version],
    );
    const affectedRows = (updateResult as any)?.affectedRows ?? (updateResult as any)?.rowCount ?? 0;
    if (affectedRows === 0) {
      return err(new DomainError('insufficient_stock', 'Insufficient stock available or concurrent modification detected'));
    }
    return ok(undefined);
  }

  private async createAndSaveDelivery(
    customer: Customer,
    input: CreateTransactionInput,
  ): Promise<Result<Delivery, Error>> {
    const deliveryResult = Delivery.create({
      transactionId: '', // will be set after transaction is created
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

  private async createAndSaveTransaction(
    priceCents: number,
    customer: Customer,
    input: CreateTransactionInput,
    reference: string,
    amountInCents: number,
  ): Promise<Result<Transaction, Error>> {
    const txnResult = Transaction.create({
      reference,
      amountInCents,
      quantity: input.quantity,
      currency: 'COP',
      productId: input.productId,
      customerId: customer.id,
      acceptanceToken: input.acceptanceToken,
    });
    if (txnResult.isErr()) return err(txnResult.error);
    const saved = await this.transactionRepository.save(txnResult.value);
    if (saved.isErr()) return err(saved.error);
    return ok(txnResult.value);
  }
}
