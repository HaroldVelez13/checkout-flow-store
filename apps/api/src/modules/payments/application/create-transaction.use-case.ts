import { Injectable, Inject } from '@nestjs/common';
import { DataSource, QueryFailedError } from 'typeorm';
import { err, ok, Result } from 'neverthrow';
import { PRODUCT_REPOSITORY, CUSTOMER_REPOSITORY, TRANSACTION_REPOSITORY, ProductRepository, CustomerRepository, TransactionRepository } from '../domain/ports.js';
import { Customer } from '../domain/customer.js';
import { Transaction } from '../domain/transaction.js';
import { Money } from '../domain/value-objects/money.vo.js';

class DomainError extends Error {
  constructor(public readonly kind: string, message: string) { super(message); this.name = 'DomainError'; }
}

export interface CreateTransactionInput {
  productId: string; quantity: number; customerEmail: string; customerName: string; acceptanceToken: string; cardToken?: string; reference?: string; idempotencyKey?: string;
}

type ProductRow = { id: string; name: string; price: string; stock: number; version: number };

@Injectable()
export class CreateTransactionUseCase {
  constructor(
    @Inject(PRODUCT_REPOSITORY) private readonly productRepository: ProductRepository,
    @Inject(CUSTOMER_REPOSITORY) private readonly customerRepository: CustomerRepository,
    @Inject(TRANSACTION_REPOSITORY) private readonly transactionRepository: TransactionRepository,
    private readonly dataSource: DataSource,
  ) {}

  async execute(input: CreateTransactionInput): Promise<Result<Transaction, Error>> {
    const qr = this.dataSource.createQueryRunner();
    await qr.connect(); await qr.startTransaction();
    try {
      const product = await this.lockAndValidateProduct(qr, input.productId, input.quantity);
      if (product.isErr()) { await qr.rollbackTransaction(); return product as unknown as Result<Transaction, Error>; }
      const customer = await this.resolveOrCreateCustomer(input);
      if (customer.isErr()) { await qr.rollbackTransaction(); return customer as unknown as Result<Transaction, Error>; }
      const reference = input.reference ?? `ORDER-${crypto.randomUUID()}`;
      const dup = await this.checkDuplicateReference(reference);
      if (dup.isErr()) { await qr.rollbackTransaction(); return dup as unknown as Result<Transaction, Error>; }
      const reserved = await this.reserveStock(qr, input.productId, input.quantity, product.value.version);
      if (reserved.isErr()) { await qr.rollbackTransaction(); return reserved as unknown as Result<Transaction, Error>; }
      const txn = await this.createAndSaveTransaction(product.value.price, customer.value, input, reference);
      if (txn.isErr()) { await qr.rollbackTransaction(); return txn; }
      await qr.commitTransaction(); return ok(txn.value);
    } catch (error) {
      await qr.rollbackTransaction();
      if (error instanceof QueryFailedError) {
        if ((error as any).code === '23505') return err(new DomainError('duplicate_reference', 'Duplicate reference detected'));
        return err(new DomainError('query_failed', `Database error: ${error.message}`));
      }
      return err(new DomainError('unknown', error instanceof Error ? error.message : String(error)));
    } finally { await qr.release(); }
  }

  private async lockAndValidateProduct(qr: any, productId: string, quantity: number): Promise<Result<ProductRow, Error>> {
    const rows: ProductRow[] = await qr.query('SELECT id, name, price, stock, version FROM products WHERE id = $1 FOR UPDATE', [productId]);
    if (!rows || rows.length === 0) return err(new DomainError('product_not_found', 'Product not found'));
    const row = rows[0];
    if (row.stock < quantity) return err(new DomainError('insufficient_stock', 'Insufficient stock available'));
    return ok(row);
  }

  private async resolveOrCreateCustomer(input: CreateTransactionInput): Promise<Result<Customer, Error>> {
    const found = await this.customerRepository.findByEmail(input.customerEmail);
    if (found.isErr()) return err(found.error);
    let customer = found.value;
    if (!customer) {
      const created = Customer.create({ email: input.customerEmail, name: input.customerName });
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
    if (existing.value) return err(new DomainError('duplicate_reference', 'A transaction with this reference already exists'));
    return ok(undefined);
  }

  private async reserveStock(qr: any, productId: string, quantity: number, version: number): Promise<Result<void, Error>> {
    const updateResult = await qr.query('UPDATE products SET stock = stock - $1, version = version + 1 WHERE id = $2 AND stock >= $3 AND version = $4', [quantity, productId, quantity, version]);
    const affectedRows = (updateResult as any)?.affectedRows ?? (updateResult as any)?.rowCount ?? 0;
    if (affectedRows === 0) return err(new DomainError('insufficient_stock', 'Insufficient stock available or concurrent modification detected'));
    return ok(undefined);
  }

  private async createAndSaveTransaction(priceCents: string, customer: Customer, input: CreateTransactionInput, reference: string): Promise<Result<Transaction, Error>> {
    const priceResult = Money.create(priceCents);
    if (priceResult.isErr()) return err(priceResult.error);
    const amountInCents = parseInt(priceCents, 10) * input.quantity;
    const txnResult = Transaction.create({ reference, amountInCents, currency: priceResult.value.currency, productId: input.productId, customerId: customer.id, acceptanceToken: input.acceptanceToken });
    if (txnResult.isErr()) return err(txnResult.error);
    const saved = await this.transactionRepository.save(txnResult.value);
    if (saved.isErr()) return err(saved.error);
    return ok(txnResult.value);
  }
}
