import { err, ok, Result } from 'neverthrow';
import { CreateTransactionUseCase } from '../create-transaction.use-case.js';
import {
  PRODUCT_REPOSITORY,
  CUSTOMER_REPOSITORY,
  TRANSACTION_REPOSITORY,
  ProductRepository,
  CustomerRepository,
  TransactionRepository,
} from '../../domain/ports.js';
import { Product } from '../../domain/product.js';
import { Customer } from '../../domain/customer.js';
import { Transaction } from '../../domain/transaction.js';
import { Money, Stock } from '../../domain/product.js';

class MockProductRepository implements ProductRepository {
  private product: Product | null = null;
  private shouldFail = false;
  private saveError: Error | null = null;
  private findError: Error | null = null;

  setProduct(product: Product | null) {
    this.product = product;
  }

  setShouldFail(shouldFail: boolean) {
    this.shouldFail = shouldFail;
  }

  setSaveError(error: Error | null) {
    this.saveError = error;
  }

  setFindError(error: Error | null) {
    this.findError = error;
  }

  async save(): Promise<Result<void, Error>> {
    if (this.saveError) return err(this.saveError);
    return ok(undefined);
  }

  async findById(): Promise<Result<Product | null, Error>> {
    if (this.findError) return err(this.findError);
    if (this.shouldFail) return err(new Error('db error'));
    return ok(this.product);
  }
}

class MockCustomerRepository implements CustomerRepository {
  private customer: Customer | null = null;
  private saveError: Error | null = null;
  private findError: Error | null = null;

  setCustomer(customer: Customer | null) {
    this.customer = customer;
  }

  setSaveError(error: Error | null) {
    this.saveError = error;
  }

  setFindError(error: Error | null) {
    this.findError = error;
  }

  async save(): Promise<Result<void, Error>> {
    if (this.saveError) return err(this.saveError);
    return ok(undefined);
  }

  async findById(): Promise<Result<Customer | null, Error>> {
    return ok(this.customer);
  }

  async findByEmail(): Promise<Result<Customer | null, Error>> {
    if (this.findError) return err(this.findError);
    return ok(this.customer);
  }
}

class MockTransactionRepository implements TransactionRepository {
  private savedTransaction: Transaction | null = null;
  private saveError: Error | null = null;

  setSaveError(error: Error | null) {
    this.saveError = error;
  }

  getSavedTransaction(): Transaction | null {
    return this.savedTransaction;
  }

  async save(transaction: Transaction): Promise<Result<void, Error>> {
    if (this.saveError) return err(this.saveError);
    this.savedTransaction = transaction;
    return ok(undefined);
  }

  async findById(): Promise<Result<Transaction | null, Error>> {
    return ok(null);
  }

  async findByReference(): Promise<Result<Transaction | null, Error>> {
    return ok(null);
  }
}

function makeProduct(props: {
  stockValue: number;
  priceAmount: string;
  id?: string;
}): Product {
  const stockResult = Stock.create(props.stockValue);
  const priceResult = Money.create(props.priceAmount);
  if (stockResult.isErr() || priceResult.isErr()) {
    throw new Error('Failed to create test product');
  }
  return Product.create({
    id: props.id ?? 'prod-123',
    name: 'Test Product',
    price: priceResult.value,
    stock: stockResult.value,
  }).value as Product;
}

describe('CreateTransactionUseCase', () => {
  let productRepo: MockProductRepository;
  let customerRepo: MockCustomerRepository;
  let transactionRepo: MockTransactionRepository;
  let useCase: CreateTransactionUseCase;

  beforeEach(() => {
    productRepo = new MockProductRepository();
    customerRepo = new MockCustomerRepository();
    transactionRepo = new MockTransactionRepository();
    useCase = new CreateTransactionUseCase(
      productRepo as unknown as ProductRepository,
      customerRepo as unknown as CustomerRepository,
      transactionRepo as unknown as TransactionRepository,
    );
  });

  it('should create a valid PENDING transaction', async () => {
    const product = makeProduct({ stockValue: 100, priceAmount: '10000' });
    productRepo.setProduct(product);
    customerRepo.setCustomer(null);

    const result = await useCase.execute({
      productId: product.id,
      quantity: 2,
      customerEmail: 'customer@example.com',
      customerName: 'John Doe',
      acceptanceToken: 'tok_123',
    });

    expect(result.isOk()).toBe(true);
    if (result.isOk()) {
      expect(result.value.reference.startsWith('ORDER-')).toBe(true);
      expect(result.value.amountInCents).toBe(20000);
      expect(result.value.status).toBe('PENDING');
      expect(result.value.customerId).toBeDefined();
    }
  });

  it('should reject when out of stock', async () => {
    const product = makeProduct({ stockValue: 1, priceAmount: '10000' });
    productRepo.setProduct(product);

    const result = await useCase.execute({
      productId: product.id,
      quantity: 10,
      customerEmail: 'customer@example.com',
      customerName: 'John Doe',
      acceptanceToken: 'tok_123',
    });

    expect(result.isErr()).toBe(true);
  });

  it('should reject when product not found', async () => {
    productRepo.setProduct(null);

    const result = await useCase.execute({
      productId: 'nonexistent',
      quantity: 1,
      customerEmail: 'customer@example.com',
      customerName: 'John Doe',
      acceptanceToken: 'tok_123',
    });

    expect(result.isErr()).toBe(true);
    if (result.isErr()) {
      expect((result.error as Error).message).toContain('Product not found');
    }
  });

  it('should reject when product repository findById fails', async () => {
    productRepo.setFindError(new Error('db connection error'));

    const result = await useCase.execute({
      productId: 'prod-123',
      quantity: 1,
      customerEmail: 'customer@example.com',
      customerName: 'John Doe',
      acceptanceToken: 'tok_123',
    });

    expect(result.isErr()).toBe(true);
  });

  it('should reject when customer repository findByEmail fails', async () => {
    const product = makeProduct({ stockValue: 100, priceAmount: '10000' });
    productRepo.setProduct(product);
    customerRepo.setFindError(new Error('db connection error'));

    const result = await useCase.execute({
      productId: product.id,
      quantity: 1,
      customerEmail: 'customer@example.com',
      customerName: 'John Doe',
      acceptanceToken: 'tok_123',
    });

    expect(result.isErr()).toBe(true);
  });

  it('should reject when customer repository save fails', async () => {
    const product = makeProduct({ stockValue: 100, priceAmount: '10000' });
    productRepo.setProduct(product);
    customerRepo.setCustomer(null);
    customerRepo.setSaveError(new Error('save failed'));

    const result = await useCase.execute({
      productId: product.id,
      quantity: 1,
      customerEmail: 'customer@example.com',
      customerName: 'John Doe',
      acceptanceToken: 'tok_123',
    });

    expect(result.isErr()).toBe(true);
  });

  it('should reject when transaction repository save fails', async () => {
    const product = makeProduct({ stockValue: 100, priceAmount: '10000' });
    productRepo.setProduct(product);
    customerRepo.setCustomer(null);
    transactionRepo.setSaveError(new Error('save failed'));

    const result = await useCase.execute({
      productId: product.id,
      quantity: 1,
      customerEmail: 'customer@example.com',
      customerName: 'John Doe',
      acceptanceToken: 'tok_123',
    });

    expect(result.isErr()).toBe(true);
  });

  it('should reject when product repository save fails', async () => {
    const product = makeProduct({ stockValue: 100, priceAmount: '10000' });
    productRepo.setProduct(product);
    productRepo.setSaveError(new Error('save failed'));
    customerRepo.setCustomer(null);

    const result = await useCase.execute({
      productId: product.id,
      quantity: 1,
      customerEmail: 'customer@example.com',
      customerName: 'John Doe',
      acceptanceToken: 'tok_123',
    });

    expect(result.isErr()).toBe(true);
  });

  it('should create customer when not found and use existing customer', async () => {
    const product = makeProduct({ stockValue: 100, priceAmount: '10000' });
    const existingCustomer = Customer.create({
      id: 'cust-456',
      email: 'customer@example.com',
      name: 'Existing Customer',
    }).value as Customer;
    productRepo.setProduct(product);
    customerRepo.setCustomer(existingCustomer);

    const result = await useCase.execute({
      productId: product.id,
      quantity: 1,
      customerEmail: 'customer@example.com',
      customerName: 'John Doe',
      acceptanceToken: 'tok_123',
    });

    expect(result.isOk()).toBe(true);
    if (result.isOk()) {
      expect(result.value.customerId).toBe('cust-456');
    }
  });

  it('should reject invalid customer email', async () => {
    const product = makeProduct({ stockValue: 100, priceAmount: '10000' });
    productRepo.setProduct(product);
    customerRepo.setCustomer(null);

    const result = await useCase.execute({
      productId: product.id,
      quantity: 1,
      customerEmail: 'not-an-email',
      customerName: 'John Doe',
      acceptanceToken: 'tok_123',
    });

    expect(result.isErr()).toBe(true);
    if (result.isErr()) {
      expect((result.error as Error).message).toContain('Email');
    }
  });
});
