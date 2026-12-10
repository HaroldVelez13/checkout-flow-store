import { Injectable, Inject } from '@nestjs/common';
import { DataSource, QueryFailedError } from 'typeorm';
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
import { Money } from '../domain/product.js';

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
  reference?: string;
  idempotencyKey?: string;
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
    private readonly dataSource: DataSource,
  ) {}

  async execute(input: CreateTransactionInput): Promise<Result<Transaction, Error>> {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      // 1. Find product with pessimistic lock (SELECT ... FOR UPDATE)
      const productRows: Array<{
        id: string;
        name: string;
        price: string;
        stock: number;
        version: number;
      }> = await queryRunner.query(
        'SELECT id, name, price, stock, version FROM products WHERE id = $1 FOR UPDATE',
        [input.productId],
      );

      if (!productRows || productRows.length === 0) {
        await queryRunner.rollbackTransaction();
        return err(new DomainError('product_not_found', 'Product not found'));
      }

      const productRow = productRows[0];
      const stock = productRow.stock;
      const version = productRow.version;
      const priceAmount = productRow.price;

      // 2. Check stock availability
      if (stock < input.quantity) {
        await queryRunner.rollbackTransaction();
        return err(
          new DomainError('insufficient_stock', 'Insufficient stock available'),
        );
      }

      // 3. Find or create customer (via repository)
      const customerResult = await this.customerRepository.findByEmail(input.customerEmail);
      if (customerResult.isErr()) {
        await queryRunner.rollbackTransaction();
        return err(customerResult.error);
      }
      let customer = customerResult.value;

      if (!customer) {
        const createCustomerResult = Customer.create({
          email: input.customerEmail,
          name: input.customerName,
        });
        if (createCustomerResult.isErr()) {
          await queryRunner.rollbackTransaction();
          return err(createCustomerResult.error);
        }
        customer = createCustomerResult.value;

        const saveCustomerResult = await this.customerRepository.save(customer);
        if (saveCustomerResult.isErr()) {
          await queryRunner.rollbackTransaction();
          return err(saveCustomerResult.error);
        }
      }

      // 4. Use provided reference or generate one
      const reference = input.reference ?? `ORDER-${crypto.randomUUID()}`;

      // 5. Check for duplicate reference (idempotency replay)
      const existingTxn = await this.transactionRepository.findByReference(reference);
      if (existingTxn.isErr()) {
        await queryRunner.rollbackTransaction();
        return err(existingTxn.error);
      }
      if (existingTxn.value) {
        await queryRunner.rollbackTransaction();
        return err(
          new DomainError('duplicate_reference', 'A transaction with this reference already exists'),
        );
      }

      // 6. Conditional stock update: WHERE stock >= quantity AND version = version
      const newStock = stock - input.quantity;
      const updateResult = await queryRunner.query(
        'UPDATE products SET stock = $1, version = version + 1 WHERE id = $2 AND stock >= $3 AND version = $4',
        [newStock, input.productId, input.quantity, version],
      );

      const affectedRows = (updateResult as any)?.affectedRows ?? (updateResult as any)?.rowCount ?? 0;
      if (affectedRows === 0) {
        await queryRunner.rollbackTransaction();
        return err(
          new DomainError(
            'insufficient_stock',
            'Insufficient stock available or concurrent modification detected',
          ),
        );
      }

      // 7. Create transaction in PENDING
      const priceResult = Money.create(priceAmount);
      if (priceResult.isErr()) {
        await queryRunner.rollbackTransaction();
        return err(priceResult.error);
      }
      const amountInCents = parseInt(priceAmount, 10) * input.quantity;
      const transactionResult = Transaction.create({
        reference,
        amountInCents,
        currency: priceResult.value.currency,
        productId: input.productId,
        customerId: customer.id,
        acceptanceToken: input.acceptanceToken,
      });
      if (transactionResult.isErr()) {
        await queryRunner.rollbackTransaction();
        return err(transactionResult.error);
      }
      const transaction = transactionResult.value;

      // 8. Save transaction
      const saveTransactionResult = await this.transactionRepository.save(transaction);
      if (saveTransactionResult.isErr()) {
        await queryRunner.rollbackTransaction();
        return err(saveTransactionResult.error);
      }

      await queryRunner.commitTransaction();
      return ok(transaction);
    } catch (error) {
      await queryRunner.rollbackTransaction();
      if (error instanceof QueryFailedError) {
        if ((error as any).code === '23505') {
          return err(
            new DomainError('duplicate_reference', 'Duplicate reference detected'),
          );
        }
        return err(
          new DomainError('query_failed', `Database error: ${error.message}`),
        );
      }
      return err(
        new DomainError('unknown', error instanceof Error ? error.message : String(error)),
      );
    } finally {
      await queryRunner.release();
    }
  }
}
