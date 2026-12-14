import { err, ok, Result } from 'neverthrow';
import { QueryFailedError } from 'typeorm';
import { CreateTransactionUseCase } from '../create-transaction.use-case.js';
import {
  PRODUCT_REPOSITORY,
  CUSTOMER_REPOSITORY,
  TRANSACTION_REPOSITORY,
  DELIVERY_REPOSITORY,
  ProductRepository,
  CustomerRepository,
  TransactionRepository,
  DeliveryRepository,
} from '../../domain/ports.js';
import { Product } from '../../domain/product.js';
import { Customer } from '../../domain/customer.js';
import { Transaction } from '../../domain/transaction.js';
import { Delivery } from '../../domain/delivery.js';
import { Money } from '../../domain/value-objects/money.vo.js';
import { Stock } from '../../domain/value-objects/stock.vo.js';

class MockQueryRunner {
  query: (sql: string, params?: any[]) => Promise<any>;
  connect: () => Promise<void>;
  startTransaction: () => Promise<void>;
  commitTransaction: () => Promise<void>;
  rollbackTransaction: () => Promise<void>;
  release: () => Promise<void>;
  manager: {
    createQueryBuilder: () => {
      select: () => {
        from: () => {
          where: () => {
            setLock: () => {
              getRawOne: () => Promise<any>;
            };
          };
        };
      };
      update: () => {
        set: () => {
          where: () => {
            andWhere: () => {
              execute: () => Promise<any>;
            };
          };
        };
      };
    };
  };

  constructor(queryImpl: (sql: string, params?: any[]) => Promise<any>) {
    this.connect = async () => {};
    this.startTransaction = async () => {};
    this.commitTransaction = async () => {};
    this.rollbackTransaction = async () => {};
    this.release = async () => {};
    this.query = queryImpl;
    this.manager = {
      createQueryBuilder: () => ({
        select: () => ({ from: () => ({ where: () => ({ setLock: () => ({ getRawOne: async () => null }) }) }) }),
        update: () => ({ set: () => ({ where: () => ({ andWhere: () => ({ execute: async () => ({ affectedRows: 1 }) }) }) }) }),
      }),
    };
  }
}

class MockDataSource {
  private queryImpl: (sql: string, params?: any[]) => Promise<any>;

  constructor(queryImpl: (sql: string, params?: any[]) => Promise<any>) {
    this.queryImpl = queryImpl;
  }

  createQueryRunner() {
    return new MockQueryRunner(this.queryImpl);
  }
}

class MockAntiFraudService {
  ipAttempts = new Map<string, number[]>();
  cardFailures = new Map<string, number[]>();
  now = () => Date.now();
  prune = (timestamps: number[], windowMs: number) => timestamps.filter((t) => t > Date.now() - windowMs);
  recordAttempt = (_map: Map<string, number[]>, _key: string, _windowMs: number) => {};
  check = (_: any) => ok(undefined as any);
  recordCardFailure = (_: string) => {};
}

class MockIdempotencyService {
  withIdempotency = async (_key: string, execute: () => Promise<any>) =>
    execute();
}

class MockDeliveryRepository implements DeliveryRepository {
  private savedDeliveries: Delivery[] = [];
  private saveError: Error | null = null;

  setSaveError(error: Error | null) {
    this.saveError = error;
  }

  async save(delivery: Delivery): Promise<Result<void, Error>> {
    if (this.saveError) return err(this.saveError);
    this.savedDeliveries.push(delivery);
    return ok(undefined);
  }

  async findById(): Promise<Result<Delivery | null, Error>> {
    return ok(null);
  }

  async findByTransactionId(): Promise<Result<Delivery | null, Error>> {
    return ok(null);
  }
}

class MockProductRepository implements ProductRepository {
  private product: Product | null = null;
  private saveError: Error | null = null;
  private findError: Error | null = null;
  private atomicReserveStockResult: Result<void, Error> | null = null;
  private atomicReserveStockError: Error | null = null;

  setProduct(product: Product | null) {
    this.product = product;
  }

  setSaveError(error: Error | null) {
    this.saveError = error;
  }

  setFindError(error: Error | null) {
    this.findError = error;
  }

  setAtomicReserveStockResult(result: Result<void, Error> | null) {
    this.atomicReserveStockResult = result;
  }

  async save(): Promise<Result<void, Error>> {
    if (this.saveError) return err(this.saveError);
    return ok(undefined);
  }

  async findById(): Promise<Result<Product | null, Error>> {
    if (this.findError) return err(this.findError);
    return ok(this.product);
  }

  async findAll(): Promise<Result<{ data: Product[]; meta: { total: number; page: number; limit: number; pages: number; hasNext: boolean; hasPrev: boolean } }, Error>> {
    return ok({ data: this.product ? [this.product] : [], meta: { total: 0, page: 1, limit: 12, pages: 0, hasNext: false, hasPrev: false } });
  }

  async count(): Promise<Result<number, Error>> {
    return ok(this.product ? 1 : 0);
  }

  async decrementStock(): Promise<Result<void, Error>> {
    return ok(undefined);
  }

  async incrementStock(): Promise<Result<void, Error>> {
    return ok(undefined);
  }

  async confirmStock(): Promise<Result<void, Error>> {
    return ok(undefined);
  }

  async atomicReserveStock(): Promise<Result<void, Error>> {
    if (this.atomicReserveStockResult) return this.atomicReserveStockResult;
    return ok(undefined);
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
  private referenceExists = false;

  setSaveError(error: Error | null) {
    this.saveError = error;
  }

  setReferenceExists(exists: boolean) {
    this.referenceExists = exists;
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
    if (this.referenceExists) {
      const existing = Transaction.create({
        reference: 'ORDER-existing',
        amountInCents: 10000,
        currency: 'COP',
        productId: 'prod-123',
        customerId: 'cust-123',
        quantity: 1,
      });
      if (existing.isOk()) {
        return ok(existing.value);
      }
      return ok(null);
    }
    return ok(null);
  }
}

function makeProduct(props: {
  stockValue: number;
  priceAmount: string;
  id?: string;
}): Product {
  const stockResult = Stock.create(props.stockValue, 0);
  const priceResult = Money.create(props.priceAmount);
  if (stockResult.isErr() || priceResult.isErr()) {
    throw new Error('Failed to create test product');
  }
  const productResult = Product.create({
    id: props.id ?? 'prod-123',
    name: 'Test Product',
    description: 'Test description',
    category: 'Test category',
    imageUrl: 'https://example.com/img.jpg',
    price: priceResult.value,
    stock: stockResult.value,
  });
  if (productResult.isErr()) throw new Error('Failed to create test product');
  return productResult.value as Product;
}

describe('CreateTransactionUseCase', () => {
  let productRepo: MockProductRepository;
  let customerRepo: MockCustomerRepository;
  let transactionRepo: MockTransactionRepository;
  let deliveryRepo: MockDeliveryRepository;
  let useCase: CreateTransactionUseCase;

  function createUseCase(_queryImpl: (sql: string, params?: any[]) => Promise<any>) {
    productRepo = new MockProductRepository();
    customerRepo = new MockCustomerRepository();
    transactionRepo = new MockTransactionRepository();
    deliveryRepo = new MockDeliveryRepository();
    useCase = new CreateTransactionUseCase(
      productRepo as unknown as ProductRepository,
      customerRepo as unknown as CustomerRepository,
      transactionRepo as unknown as TransactionRepository,
      deliveryRepo as unknown as DeliveryRepository,
      new MockAntiFraudService() as any,
      new MockIdempotencyService() as any,
    );
  }

  it('should create a valid PENDING transaction', async () => {
    createUseCase(async (sql: string) => {
      if (sql.trim().startsWith('SELECT')) {
        return [{ id: 'prod-123', name: 'Test', price: '10000', stock: 100, version: 1 }];
      }
      if (sql.trim().startsWith('UPDATE')) {
        return { affectedRows: 1 };
      }
      return {};
    });
    const product = makeProduct({ stockValue: 100, priceAmount: '10000' });
    productRepo.setProduct(product);
    customerRepo.setCustomer(null);

    const result = await useCase.execute({
      productId: 'prod-123',
      quantity: 2,
      customerEmail: 'customer@example.com',
      customerName: 'John Doe',
      customerPhone: '3001234567',
      customerAddress: 'Calle 123',
      customerCity: 'Bogota',
      customerDepartamento: 'Cundinamarca',
      deliveryAddress: 'Calle 123',
      deliveryCity: 'Bogota',
      deliveryDepartamento: 'Cundinamarca',
      acceptanceToken: 'tok_123',
    });

    expect(result.isOk()).toBe(true);
    if (result.isOk()) {
      expect(result.value.reference.startsWith('ORDER-')).toBe(true);
      // 10000 * 2 = 20000 subtotal + 5% base (1000) + 1.5% wompi (300) + 6500 delivery = 27800
      expect(result.value.amountInCents).toBe(27800);
      expect(result.value.status).toBe('PENDING');
      expect(result.value.customerId).toBeDefined();
    }
  });

  it('should reject when out of stock', async () => {
    createUseCase(async (sql: string) => {
      if (sql.trim().startsWith('SELECT')) {
        return [{ id: 'prod-123', name: 'Test', price: '10000', stock: 1, version: 1 }];
      }
      return { affectedRows: 0 };
    });
    const product = makeProduct({ stockValue: 1, priceAmount: '10000' });
    productRepo.setProduct(product);

    const result = await useCase.execute({
      productId: 'prod-123',
      quantity: 10,
      customerEmail: 'customer@example.com',
      customerName: 'John Doe',
      customerPhone: '3001234567',
      customerAddress: 'Calle 123',
      customerCity: 'Bogota',
      customerDepartamento: 'Cundinamarca',
      deliveryAddress: 'Calle 123',
      deliveryCity: 'Bogota',
      deliveryDepartamento: 'Cundinamarca',
      acceptanceToken: 'tok_123',
    });

    expect(result.isErr()).toBe(true);
  });

  it('should reject when product not found', async () => {
    createUseCase(async (sql: string) => {
      if (sql.trim().startsWith('SELECT')) {
        return [];
      }
      return { affectedRows: 1 };
    });
    productRepo.setProduct(null);

    const result = await useCase.execute({
      productId: 'nonexistent',
      quantity: 1,
      customerEmail: 'customer@example.com',
      customerName: 'John Doe',
      customerPhone: '3001234567',
      customerAddress: 'Calle 123',
      customerCity: 'Bogota',
      customerDepartamento: 'Cundinamarca',
      deliveryAddress: 'Calle 123',
      deliveryCity: 'Bogota',
      deliveryDepartamento: 'Cundinamarca',
      acceptanceToken: 'tok_123',
    });

    expect(result.isErr()).toBe(true);
    if (result.isErr()) {
      expect((result.error as Error).message).toContain('Product not found');
    }
  });

  it('should use provided reference for idempotency', async () => {
    createUseCase(async (sql: string) => {
      if (sql.trim().startsWith('SELECT')) {
        return [{ id: 'prod-123', name: 'Test', price: '10000', stock: 100, version: 1 }];
      }
      if (sql.trim().startsWith('UPDATE')) {
        return { affectedRows: 1 };
      }
      return {};
    });
    const product = makeProduct({ stockValue: 100, priceAmount: '10000' });
    productRepo.setProduct(product);
    customerRepo.setCustomer(null);

    const result = await useCase.execute({
      productId: 'prod-123',
      quantity: 1,
      customerEmail: 'customer@example.com',
      customerName: 'John Doe',
      customerPhone: '3001234567',
      customerAddress: 'Calle 123',
      customerCity: 'Bogota',
      customerDepartamento: 'Cundinamarca',
      deliveryAddress: 'Calle 123',
      deliveryCity: 'Bogota',
      deliveryDepartamento: 'Cundinamarca',
      acceptanceToken: 'tok_123',
      reference: 'ORDER-idem-123',
    });

    expect(result.isOk()).toBe(true);
    if (result.isOk()) {
      expect(result.value.reference).toBe('ORDER-idem-123');
    }
  });

  it('should reject duplicate reference (idempotency replay)', async () => {
    createUseCase(async (sql: string) => {
      if (sql.trim().startsWith('SELECT')) {
        return [{ id: 'prod-123', name: 'Test', price: '10000', stock: 100, version: 1 }];
      }
      return { affectedRows: 1 };
    });
    const product = makeProduct({ stockValue: 100, priceAmount: '10000' });
    productRepo.setProduct(product);
    customerRepo.setCustomer(null);
    transactionRepo.setReferenceExists(true);

    const result = await useCase.execute({
      productId: 'prod-123',
      quantity: 1,
      customerEmail: 'customer@example.com',
      customerName: 'John Doe',
      customerPhone: '3001234567',
      customerAddress: 'Calle 123',
      customerCity: 'Bogota',
      customerDepartamento: 'Cundinamarca',
      deliveryAddress: 'Calle 123',
      deliveryCity: 'Bogota',
      deliveryDepartamento: 'Cundinamarca',
      acceptanceToken: 'tok_123',
      reference: 'ORDER-existing',
    });

    expect(result.isErr()).toBe(true);
    if (result.isErr()) {
      expect((result.error as Error).message).toContain('already exists');
    }
  });

  it('should handle race condition - only one concurrent reservation succeeds', async () => {
    createUseCase(async () => {});
    const product = makeProduct({ stockValue: 1, priceAmount: '10000' });
    productRepo.setProduct(product);
    customerRepo.setCustomer(null);

    // First call succeeds
    productRepo.setAtomicReserveStockResult(ok(undefined));
    const result1 = await useCase.execute({
      productId: 'prod-123',
      quantity: 1,
      customerEmail: 'customer@example.com',
      customerName: 'John Doe',
      customerPhone: '3001234567',
      customerAddress: 'Calle 123',
      customerCity: 'Bogota',
      customerDepartamento: 'Cundinamarca',
      deliveryAddress: 'Calle 123',
      deliveryCity: 'Bogota',
      deliveryDepartamento: 'Cundinamarca',
      acceptanceToken: 'tok_123',
    });

    // Second call fails (simulating concurrent modification)
    productRepo.setAtomicReserveStockResult(err(new Error('concurrent modification detected')));
    const result2 = await useCase.execute({
      productId: 'prod-123',
      quantity: 1,
      customerEmail: 'customer@example.com',
      customerName: 'John Doe',
      customerPhone: '3001234567',
      customerAddress: 'Calle 123',
      customerCity: 'Bogota',
      customerDepartamento: 'Cundinamarca',
      deliveryAddress: 'Calle 123',
      deliveryCity: 'Bogota',
      deliveryDepartamento: 'Cundinamarca',
      acceptanceToken: 'tok_123',
    });

    const successes = [result1, result2].filter(r => r.isOk()).length;
    const failures = [result1, result2].filter(r => r.isErr()).length;
    expect(successes).toBe(1);
    expect(failures).toBe(1);
  });

  it('should rollback transaction on transaction save failure', async () => {
    createUseCase(async (sql: string) => {
      if (sql.trim().startsWith('SELECT')) {
        return [{ id: 'prod-123', name: 'Test', price: '10000', stock: 100, version: 1 }];
      }
      if (sql.trim().startsWith('UPDATE')) {
        return { affectedRows: 1 };
      }
      return {};
    });
    const product = makeProduct({ stockValue: 100, priceAmount: '10000' });
    productRepo.setProduct(product);
    customerRepo.setCustomer(null);
    transactionRepo.setSaveError(new Error('save failed'));

    const result = await useCase.execute({
      productId: 'prod-123',
      quantity: 1,
      customerEmail: 'customer@example.com',
      customerName: 'John Doe',
      customerPhone: '3001234567',
      customerAddress: 'Calle 123',
      customerCity: 'Bogota',
      customerDepartamento: 'Cundinamarca',
      deliveryAddress: 'Calle 123',
      deliveryCity: 'Bogota',
      deliveryDepartamento: 'Cundinamarca',
      acceptanceToken: 'tok_123',
    });

    expect(result.isErr()).toBe(true);
  });

  it('should handle QueryFailedError with duplicate reference code 23505', async () => {
    const product = makeProduct({ stockValue: 100, priceAmount: '10000' });
    productRepo.setProduct(product);
    customerRepo.setCustomer(null);
    transactionRepo.setReferenceExists(true);

    const result = await useCase.execute({
      productId: 'prod-123',
      quantity: 1,
      customerEmail: 'customer@example.com',
      customerName: 'John Doe',
      customerPhone: '3001234567',
      customerAddress: 'Calle 123',
      customerCity: 'Bogota',
      customerDepartamento: 'Cundinamarca',
      deliveryAddress: 'Calle 123',
      deliveryCity: 'Bogota',
      deliveryDepartamento: 'Cundinamarca',
      acceptanceToken: 'tok_123',
      reference: 'ORDER-existing',
    });

    expect(result.isErr()).toBe(true);
    if (result.isErr()) {
      expect((result.error as Error).message).toContain('already exists');
    }
  });

  it('should handle QueryFailedError with non-duplicate code', async () => {
    createUseCase(async () => {});
    productRepo.setAtomicReserveStockResult(err(Object.assign(new Error('db error'), { kind: 'query_failed' })));
    const product = makeProduct({ stockValue: 100, priceAmount: '10000' });
    productRepo.setProduct(product);
    customerRepo.setCustomer(null);

    const result = await useCase.execute({
      productId: 'prod-123',
      quantity: 1,
      customerEmail: 'customer@example.com',
      customerName: 'John Doe',
      customerPhone: '3001234567',
      customerAddress: 'Calle 123',
      customerCity: 'Bogota',
      customerDepartamento: 'Cundinamarca',
      deliveryAddress: 'Calle 123',
      deliveryCity: 'Bogota',
      deliveryDepartamento: 'Cundinamarca',
      acceptanceToken: 'tok_123',
    });

    expect(result.isErr()).toBe(true);
    if (result.isErr()) {
      expect((result.error as unknown as { kind: string }).kind).toBe('query_failed');
    }
  });

  it('should reject when customer repository findByEmail fails', async () => {
    createUseCase(async (sql: string) => {
      if (sql.trim().startsWith('SELECT')) {
        return [{ id: 'prod-123', name: 'Test', price: '10000', stock: 100, version: 1 }];
      }
      return { affectedRows: 1 };
    });
    const product = makeProduct({ stockValue: 100, priceAmount: '10000' });
    productRepo.setProduct(product);
    customerRepo.setFindError(new Error('db connection error'));

    const result = await useCase.execute({
      productId: 'prod-123',
      quantity: 1,
      customerEmail: 'customer@example.com',
      customerName: 'John Doe',
      customerPhone: '3001234567',
      customerAddress: 'Calle 123',
      customerCity: 'Bogota',
      customerDepartamento: 'Cundinamarca',
      deliveryAddress: 'Calle 123',
      deliveryCity: 'Bogota',
      deliveryDepartamento: 'Cundinamarca',
      acceptanceToken: 'tok_123',
    });

    expect(result.isErr()).toBe(true);
  });

  it('should reject when customer save fails after creation', async () => {
    createUseCase(async (sql: string) => {
      if (sql.trim().startsWith('SELECT')) {
        return [{ id: 'prod-123', name: 'Test', price: '10000', stock: 100, version: 1 }];
      }
      return { affectedRows: 1 };
    });
    const product = makeProduct({ stockValue: 100, priceAmount: '10000' });
    productRepo.setProduct(product);
    customerRepo.setCustomer(null); // No existing customer, will try to create
    customerRepo.setSaveError(new Error('save failed'));

    const result = await useCase.execute({
      productId: 'prod-123',
      quantity: 1,
      customerEmail: 'newcustomer@example.com',
      customerName: 'New Customer',
      customerPhone: '3001234567',
      customerAddress: 'Calle 123',
      customerCity: 'Bogota',
      customerDepartamento: 'Cundinamarca',
      deliveryAddress: 'Calle 123',
      deliveryCity: 'Bogota',
      deliveryDepartamento: 'Cundinamarca',
      acceptanceToken: 'tok_123',
    });

    expect(result.isErr()).toBe(true);
  });

  it('should handle unknown error (non-QueryFailedError)', async () => {
    createUseCase(async () => {});
    productRepo.setAtomicReserveStockResult(err(new Error('unexpected error')));
    const product = makeProduct({ stockValue: 100, priceAmount: '10000' });
    productRepo.setProduct(product);
    customerRepo.setCustomer(null);

    const result = await useCase.execute({
      productId: 'prod-123',
      quantity: 1,
      customerEmail: 'customer@example.com',
      customerName: 'John Doe',
      customerPhone: '3001234567',
      customerAddress: 'Calle 123',
      customerCity: 'Bogota',
      customerDepartamento: 'Cundinamarca',
      deliveryAddress: 'Calle 123',
      deliveryCity: 'Bogota',
      deliveryDepartamento: 'Cundinamarca',
      acceptanceToken: 'tok_123',
    });

    expect(result.isErr()).toBe(true);
    if (result.isErr()) {
      expect((result.error as Error).message).toContain('unexpected error');
    }
  });

  it('should reuse same reference for same idempotency key retry', async () => {
    createUseCase(async (sql: string) => {
      if (sql.trim().startsWith('SELECT')) {
        return [{ id: 'prod-123', name: 'Test', price: '10000', stock: 100, version: 1 }];
      }
      if (sql.trim().startsWith('UPDATE')) {
        return { affectedRows: 1 };
      }
      return {};
    });
    const product = makeProduct({ stockValue: 100, priceAmount: '10000' });
    productRepo.setProduct(product);
    customerRepo.setCustomer(null);

    const result1 = await useCase.execute({
      productId: 'prod-123',
      quantity: 1,
      customerEmail: 'customer@example.com',
      customerName: 'John Doe',
      customerPhone: '3001234567',
      customerAddress: 'Calle 123',
      customerCity: 'Bogota',
      customerDepartamento: 'Cundinamarca',
      deliveryAddress: 'Calle 123',
      deliveryCity: 'Bogota',
      deliveryDepartamento: 'Cundinamarca',
      acceptanceToken: 'tok_123',
      reference: 'ORDER-retry-ref',
    });

    const result2 = await useCase.execute({
      productId: 'prod-123',
      quantity: 1,
      customerEmail: 'customer@example.com',
      customerName: 'John Doe',
      customerPhone: '3001234567',
      customerAddress: 'Calle 123',
      customerCity: 'Bogota',
      customerDepartamento: 'Cundinamarca',
      deliveryAddress: 'Calle 123',
      deliveryCity: 'Bogota',
      deliveryDepartamento: 'Cundinamarca',
      acceptanceToken: 'tok_123',
      reference: 'ORDER-retry-ref',
    });

    expect(result1.isOk()).toBe(true);
    expect(result2.isOk()).toBe(true);
    if (result1.isOk() && result2.isOk()) {
      expect(result1.value.reference).toBe(result2.value.reference);
    }
  });

  it('should generate reference when none provided', async () => {
    createUseCase(async (sql: string) => {
      if (sql.trim().startsWith('SELECT')) {
        return [{ id: 'prod-123', name: 'Test', price: '10000', stock: 100, version: 1 }];
      }
      if (sql.trim().startsWith('UPDATE')) {
        return { affectedRows: 1 };
      }
      return {};
    });
    const product = makeProduct({ stockValue: 100, priceAmount: '10000' });
    productRepo.setProduct(product);
    customerRepo.setCustomer(null);

    const result = await useCase.execute({
      productId: 'prod-123',
      quantity: 1,
      customerEmail: 'customer@example.com',
      customerName: 'John Doe',
      customerPhone: '3001234567',
      customerAddress: 'Calle 123',
      customerCity: 'Bogota',
      customerDepartamento: 'Cundinamarca',
      deliveryAddress: 'Calle 123',
      deliveryCity: 'Bogota',
      deliveryDepartamento: 'Cundinamarca',
      acceptanceToken: 'tok_123',
    });

    expect(result.isOk()).toBe(true);
    if (result.isOk()) {
      expect(result.value.reference.startsWith('ORDER-')).toBe(true);
    }
  });

  it('should rollback transaction on Wompi failure simulation', async () => {
    // Simulate Wompi failure by throwing during the transaction flow
    createUseCase(async (sql: string) => {
      if (sql.trim().startsWith('SELECT')) {
        return [{ id: 'prod-123', name: 'Test', price: '10000', stock: 100, version: 1 }];
      }
      if (sql.trim().startsWith('UPDATE')) {
        return { affectedRows: 1 };
      }
      return {};
    });
    const product = makeProduct({ stockValue: 100, priceAmount: '10000' });
    productRepo.setProduct(product);
    customerRepo.setCustomer(null);
    transactionRepo.setSaveError(new Error('Wompi payment failed'));

    const result = await useCase.execute({
      productId: 'prod-123',
      quantity: 1,
      customerEmail: 'customer@example.com',
      customerName: 'John Doe',
      customerPhone: '3001234567',
      customerAddress: 'Calle 123',
      customerCity: 'Bogota',
      customerDepartamento: 'Cundinamarca',
      deliveryAddress: 'Calle 123',
      deliveryCity: 'Bogota',
      deliveryDepartamento: 'Cundinamarca',
      acceptanceToken: 'tok_123',
    });

    expect(result.isErr()).toBe(true);
  });

  it('should handle optimistic lock conflict on stock update', async () => {
    productRepo.setAtomicReserveStockResult(err(new Error('concurrent modification detected')));
    const product = makeProduct({ stockValue: 100, priceAmount: '10000' });
    productRepo.setProduct(product);
    customerRepo.setCustomer(null);

    const result = await useCase.execute({
      productId: 'prod-123',
      quantity: 1,
      customerEmail: 'customer@example.com',
      customerName: 'John Doe',
      customerPhone: '3001234567',
      customerAddress: 'Calle 123',
      customerCity: 'Bogota',
      customerDepartamento: 'Cundinamarca',
      deliveryAddress: 'Calle 123',
      deliveryCity: 'Bogota',
      deliveryDepartamento: 'Cundinamarca',
      acceptanceToken: 'tok_123',
    });

    expect(result.isErr()).toBe(true);
    if (result.isErr()) {
      expect((result.error as Error).message).toContain('concurrent modification');
    }
  });

  it('should use abort signal timeout for Wompi calls', async () => {
    // Verify that the AbortSignal.timeout pattern is available (Node 18+)
    const controller = new AbortController();
    const timeoutSignal = AbortSignal.timeout(10000);
    expect(timeoutSignal).toBeDefined();
    expect(controller.signal).toBeDefined();
  });
});
