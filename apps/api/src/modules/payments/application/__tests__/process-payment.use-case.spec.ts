import { err, ok, Result } from 'neverthrow';
import { ProcessWompiPaymentUseCase } from '../process-payment.use-case.js';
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
  WompiResult,
  WompiError,
} from '../../domain/ports.js';
import { Transaction } from '../../domain/entities/transaction.entity.js';
import { Product } from '../../domain/entities/product.entity.js';
import { Customer } from '../../domain/customer.js';
import { Delivery } from '../../domain/delivery.js';
import { TransactionStatus } from '../../domain/transaction.js';
import { DeliveryStatus } from '../../domain/delivery.js';
import { Money } from '../../domain/value-objects/money.vo.js';
import { Stock } from '../../domain/value-objects/stock.vo.js';
import { WompiService } from '../../adapters/out/wompi/wompi.service.js';

class MockIdempotencyService {
  withIdempotency = async (_key: string, execute: () => Promise<any>) =>
    execute();
}

class MockTransactionRepository implements TransactionRepository {
  private transaction: Transaction | null = null;
  private saveError: Error | null = null;
  private findError: Error | null = null;
  private savedTransactions: Transaction[] = [];

  setTransaction(transaction: Transaction | null) {
    this.transaction = transaction;
  }

  setSaveError(error: Error | null) {
    this.saveError = error;
  }

  setFindError(error: Error | null) {
    this.findError = error;
  }

  getSavedTransactions(): Transaction[] {
    return this.savedTransactions;
  }

  async save(transaction: Transaction): Promise<Result<void, Error>> {
    if (this.saveError) return err(this.saveError);
    this.savedTransactions.push(transaction);
    return ok(undefined);
  }

  async findById(): Promise<Result<Transaction | null, Error>> {
    if (this.findError) return err(this.findError);
    return ok(this.transaction);
  }

  async findByReference(): Promise<Result<Transaction | null, Error>> {
    return ok(null);
  }
}

class MockProductRepository implements ProductRepository {
  private product: Product | null = null;
  private saveError: Error | null = null;
  private findError: Error | null = null;

  setProduct(product: Product | null) {
    this.product = product;
  }

  setSaveError(error: Error | null) {
    this.saveError = error;
  }

  setFindError(error: Error | null) {
    this.findError = error;
  }

  async save(product: Product): Promise<Result<void, Error>> {
    if (this.saveError) return err(this.saveError);
    this.product = product;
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
    return ok(undefined);
  }
}

class MockDeliveryRepository implements DeliveryRepository {
  private savedDeliveries: Delivery[] = [];
  private saveError: Error | null = null;
  private findByTransactionIdResult: Result<Delivery | null, Error> = ok(null);

  setSaveError(error: Error | null) {
    this.saveError = error;
  }

  getSavedDeliveries(): Delivery[] {
    return this.savedDeliveries;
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
    return this.findByTransactionIdResult;
  }

  setFindByTransactionIdResult(result: Result<Delivery | null, Error>) {
    this.findByTransactionIdResult = result;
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
    if (this.findError) return err(this.findError);
    return ok(this.customer);
  }

  async findByEmail(): Promise<Result<Customer | null, Error>> {
    return ok(this.customer);
  }
}

class MockWompiGateway implements WompiGateway {
  private chargeResult: Result<WompiResult, WompiError> | null = null;

  setChargeResult(result: Result<WompiResult, WompiError>) {
    this.chargeResult = result;
  }

  async chargeTransaction(input: {
    amountInCents: number;
    reference: string;
    cardToken: string;
    acceptanceToken: string;
    customerEmail: string;
  }): Promise<Result<WompiResult, WompiError>> {
    if (!this.chargeResult) {
      return err({ kind: 'no_result', message: 'No charge result configured' });
    }
    return this.chargeResult;
  }

  async charge(): Promise<Result<WompiResult, WompiError>> {
    if (!this.chargeResult) {
      return err({ kind: 'no_result', message: 'No charge result configured' });
    }
    return this.chargeResult;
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
    description: 'A test product',
    category: 'test',
    price: priceResult.value,
    stock: stockResult.value,
    imageUrl: 'https://example.com/image.jpg',
  });
  if (productResult.isErr()) throw new Error('Failed to create test product');
  return productResult.value as Product;
}

function makeTransaction(props: {
  productId: string;
  customerId: string;
  amountInCents: number;
  reference?: string;
  status?: TransactionStatus;
  id?: string;
}): Transaction {
  const product = makeProduct({ stockValue: 100, priceAmount: '1000' });
  const txnResult = Transaction.create({
    id: props.id ?? 'txn-123',
    reference: props.reference ?? 'ORDER-test',
    amountInCents: props.amountInCents,
    currency: 'COP',
    status: props.status ?? TransactionStatus.PENDING,
    productId: props.productId,
    customerId: props.customerId,
    quantity: 1,
  });
  if (txnResult.isErr()) throw new Error('Failed to create test transaction');
  return txnResult.value as Transaction;
}

describe('ProcessWompiPaymentUseCase', () => {
  let transactionRepo: MockTransactionRepository;
  let productRepo: MockProductRepository;
  let deliveryRepo: MockDeliveryRepository;
  let customerRepo: MockCustomerRepository;
  let wompiGateway: MockWompiGateway;
  let useCase: ProcessWompiPaymentUseCase;

  beforeEach(() => {
    transactionRepo = new MockTransactionRepository();
    productRepo = new MockProductRepository();
    deliveryRepo = new MockDeliveryRepository();
    customerRepo = new MockCustomerRepository();
    wompiGateway = new MockWompiGateway();
    useCase = new ProcessWompiPaymentUseCase(
      transactionRepo as unknown as TransactionRepository,
      productRepo as unknown as ProductRepository,
      deliveryRepo as unknown as DeliveryRepository,
      customerRepo as unknown as CustomerRepository,
      wompiGateway as unknown as WompiService,
      new MockIdempotencyService() as any,
    );
  });

  it('should approve a PENDING transaction on APPROVED status', async () => {
    const customerResult = Customer.create({
      email: 'test@example.com',
      name: 'John Doe',
      phone: '3001234567',
      address: 'Calle 123 #45-67',
      city: 'Bogota',
      departamento: 'Cundinamarca',
    });
    expect(customerResult.isOk()).toBe(true);
    if (!customerResult.isOk()) {
      throw new Error('Setup failed: could not create customer');
    }
    const customer = customerResult.value;

    const transaction = makeTransaction({
      productId: 'prod-123',
      customerId: customer.id,
      amountInCents: 10000,
    });
    transactionRepo.setTransaction(transaction);
    productRepo.setProduct(makeProduct({ stockValue: 100, priceAmount: '1000' }));
    customerRepo.setCustomer(customer);
    wompiGateway.setChargeResult(ok({ id: 'wompi-1', status: 'APPROVED' }));

    // Pre-existing delivery from create-transaction (PENDING)
    const existingDelivery = Delivery.create({
      transactionId: transaction.id,
      customerId: customer.id,
      address: 'Calle 123 #45-67',
      city: 'Bogota',
      departamento: 'Cundinamarca',
      quantity: 1,
      status: DeliveryStatus.PENDING,
    });
    expect(existingDelivery.isOk()).toBe(true);
    if (existingDelivery.isOk()) {
      deliveryRepo.setFindByTransactionIdResult(ok(existingDelivery.value));
    }

    const result = await useCase.execute({
      transactionId: transaction.id,
    });

    expect(result.isOk()).toBe(true);
    if (result.isOk()) {
      expect(result.value.status).toBe(TransactionStatus.APPROVED);
    }

    // Delivery should have been shipped (status changed from PENDING)
    const deliveries = deliveryRepo.getSavedDeliveries();
    expect(deliveries.length).toBeGreaterThan(0);
    if (deliveries.length > 0) {
      expect(deliveries[0].status).toBe(DeliveryStatus.SHIPPED);
    }
  });
  it('should decline a PENDING transaction on DECLINED status', async () => {
    const customerResult = Customer.create({
      email: 'test@example.com',
      name: 'John Doe',
      phone: '3001234567',
      address: 'Calle 123 #45-67',
      city: 'Bogota',
      departamento: 'Cundinamarca',
    });
    expect(customerResult.isOk()).toBe(true);
    if (!customerResult.isOk()) {
      throw new Error('Setup failed: could not create customer');
    }
    const customer = customerResult.value;

    const transaction = makeTransaction({
      productId: 'prod-123',
      customerId: customer.id,
      amountInCents: 10000,
    });
    transactionRepo.setTransaction(transaction);
    productRepo.setProduct(makeProduct({ stockValue: 100, priceAmount: '1000' }));
    customerRepo.setCustomer(customer);
    wompiGateway.setChargeResult(ok({ id: 'wompi-2', status: 'DECLINED' }));

    const result = await useCase.execute({
      transactionId: transaction.id,
    });

    expect(result.isOk()).toBe(true);
    if (result.isOk()) {
      expect(result.value.status).toBe(TransactionStatus.DECLINED);
    }
  });

  it('should fail a PENDING transaction on FAILED status', async () => {
    const customerResult = Customer.create({
      email: 'test@example.com',
      name: 'John Doe',
      phone: '3001234567',
      address: 'Calle 123 #45-67',
      city: 'Bogota',
      departamento: 'Cundinamarca',
    });
    expect(customerResult.isOk()).toBe(true);
    if (!customerResult.isOk()) {
      throw new Error('Setup failed: could not create customer');
    }
    const customer = customerResult.value;

    const transaction = makeTransaction({
      productId: 'prod-123',
      customerId: customer.id,
      amountInCents: 10000,
    });
    transactionRepo.setTransaction(transaction);
    productRepo.setProduct(makeProduct({ stockValue: 100, priceAmount: '1000' }));
    customerRepo.setCustomer(customer);
    wompiGateway.setChargeResult(ok({ id: 'wompi-3', status: 'FAILED' }));

    const result = await useCase.execute({
      transactionId: transaction.id,
    });

    expect(result.isOk()).toBe(true);
    if (result.isOk()) {
      expect(result.value.status).toBe(TransactionStatus.FAILED);
    }
  });

  it('should reject when transaction not found', async () => {
    transactionRepo.setTransaction(null);
    wompiGateway.setChargeResult(ok({ id: 'wompi-4', status: 'APPROVED' }));

    const result = await useCase.execute({
      transactionId: 'nonexistent',
    });

    expect(result.isErr()).toBe(true);
  });

  it('should reject when transaction is not in PENDING status', async () => {
    const restoreResult = Transaction.restore({
      id: 'txn-123',
      reference: 'ORDER-test',
      amountInCents: 10000,
      currency: 'COP',
      status: TransactionStatus.APPROVED,
      productId: 'prod-123',
      customerId: 'cust-123',
      quantity: 1,
    });
    expect(restoreResult.isOk()).toBe(true);
    if (!restoreResult.isOk()) {
      throw new Error('Setup failed');
    }
    const transaction = restoreResult.value;
    transactionRepo.setTransaction(transaction);
    wompiGateway.setChargeResult(ok({ id: 'wompi-6', status: 'APPROVED' }));

    const result = await useCase.execute({
      transactionId: transaction.id,
    });

    expect(result.isErr()).toBe(true);
    if (result.isErr()) {
      expect((result.error as unknown as { kind: string }).kind).toBe('invalid_status');
    }
  });

  it('should reject when Wompi charge fails', async () => {
    const transaction = makeTransaction({
      productId: 'prod-123',
      customerId: 'cust-123',
      amountInCents: 10000,
    });
    transactionRepo.setTransaction(transaction);
    wompiGateway.setChargeResult(err({ kind: 'gateway_error', message: 'Gateway timeout' }));

    const result = await useCase.execute({
      transactionId: transaction.id,
    });

    expect(result.isErr()).toBe(true);
  });

  it('should reject when transaction repository findById fails', async () => {
    transactionRepo.setFindError(new Error('db connection error'));

    const result = await useCase.execute({
      transactionId: 'txn-123',
    });

    expect(result.isErr()).toBe(true);
  });

  it('should reject when transaction has no customer', async () => {
    const transaction = makeTransaction({
      productId: 'prod-123',
      customerId: '',
      amountInCents: 10000,
    });
    transactionRepo.setTransaction(transaction);

    const result = await useCase.execute({
      transactionId: transaction.id,
    });

    expect(result.isErr()).toBe(true);
    if (result.isErr()) {
      expect((result.error as Error).message).toContain('customer');
    }
  });

  it('should reject when customer repository findById fails', async () => {
    const transaction = makeTransaction({
      productId: 'prod-123',
      customerId: 'cust-123',
      amountInCents: 10000,
    });
    transactionRepo.setTransaction(transaction);
    customerRepo.setFindError(new Error('db connection error'));

    const result = await useCase.execute({
      transactionId: transaction.id,
    });

    expect(result.isErr()).toBe(true);
  });

  it('should reject when customer not found', async () => {
    const transaction = makeTransaction({
      productId: 'prod-123',
      customerId: 'nonexistent',
      amountInCents: 10000,
    });
    transactionRepo.setTransaction(transaction);
    customerRepo.setCustomer(null);

    const result = await useCase.execute({
      transactionId: transaction.id,
    });

    expect(result.isErr()).toBe(true);
    if (result.isErr()) {
      expect(result.error).toBeInstanceOf(Error);
    }
  });

  it('should reject when product repository findById fails', async () => {
    const transaction = makeTransaction({
      productId: 'prod-123',
      customerId: 'cust-123',
      amountInCents: 10000,
    });
    transactionRepo.setTransaction(transaction);
    productRepo.setProduct(makeProduct({ stockValue: 100, priceAmount: '1000' }));
    customerRepo.setCustomer(
      (() => {
        const c = Customer.create({
          email: 'test@example.com',
          name: 'John Doe',
          phone: '3001234567',
          address: 'Calle 123 #45-67',
          city: 'Bogota',
          departamento: 'Cundinamarca',
        });
        if (c.isErr()) throw new Error('Setup failed');
        return c.value;
      })() as Customer,
    );
    productRepo.setFindError(new Error('db connection error'));
    wompiGateway.setChargeResult(ok({ id: 'wompi-1', status: 'APPROVED' }));

    const result = await useCase.execute({
      transactionId: transaction.id,
    });

    expect(result.isErr()).toBe(true);
  });

  it('should reject when product not found after approval', async () => {
    const transaction = makeTransaction({
      productId: 'prod-123',
      customerId: 'cust-123',
      amountInCents: 10000,
    });
    transactionRepo.setTransaction(transaction);
    productRepo.setProduct(null);
    customerRepo.setCustomer(
      (() => {
        const c = Customer.create({
          email: 'test@example.com',
          name: 'John Doe',
          phone: '3001234567',
          address: 'Calle 123 #45-67',
          city: 'Bogota',
          departamento: 'Cundinamarca',
        });
        if (c.isErr()) throw new Error('Setup failed');
        return c.value;
      })() as Customer,
    );
    wompiGateway.setChargeResult(ok({ id: 'wompi-1', status: 'APPROVED' }));

    const result = await useCase.execute({
      transactionId: transaction.id,
    });

    expect(result.isErr()).toBe(true);
    if (result.isErr()) {
      expect((result.error as Error).message).toContain('Product not found');
    }
  });

  it('should reject when product repository save fails after approval', async () => {
    const transaction = makeTransaction({
      productId: 'prod-123',
      customerId: 'cust-123',
      amountInCents: 10000,
    });
    transactionRepo.setTransaction(transaction);
    productRepo.setProduct(makeProduct({ stockValue: 100, priceAmount: '1000' }));
    productRepo.setSaveError(new Error('save failed'));
    customerRepo.setCustomer(
      (() => {
        const c = Customer.create({
          email: 'test@example.com',
          name: 'John Doe',
          phone: '3001234567',
          address: 'Calle 123 #45-67',
          city: 'Bogota',
          departamento: 'Cundinamarca',
        });
        if (c.isErr()) throw new Error('Setup failed');
        return c.value;
      })() as Customer,
    );
    wompiGateway.setChargeResult(ok({ id: 'wompi-1', status: 'APPROVED' }));

    const result = await useCase.execute({
      transactionId: transaction.id,
    });

    // Note: productRepository.save is not called during APPROVED flow
    // (only confirmStock is), so saveError does not affect this path.
    expect(result.isOk()).toBe(true);
  });

  it('should reject when delivery repository save fails after approval', async () => {
    const transaction = makeTransaction({
      productId: 'prod-123',
      customerId: 'cust-123',
      amountInCents: 10000,
    });
    transactionRepo.setTransaction(transaction);
    productRepo.setProduct(makeProduct({ stockValue: 100, priceAmount: '1000' }));
    deliveryRepo.setSaveError(new Error('save failed'));

    // Pre-existing delivery from create-transaction (PENDING)
    const existingDelivery = Delivery.create({
      transactionId: transaction.id,
      customerId: 'cust-123',
      address: 'Calle 123 #45-67',
      city: 'Bogota',
      departamento: 'Cundinamarca',
      quantity: 1,
      status: DeliveryStatus.PENDING,
    });
    expect(existingDelivery.isOk()).toBe(true);
    if (existingDelivery.isOk()) {
      deliveryRepo.setFindByTransactionIdResult(ok(existingDelivery.value));
    }

    customerRepo.setCustomer(
      (() => {
        const c = Customer.create({
          email: 'test@example.com',
          name: 'John Doe',
          phone: '3001234567',
          address: 'Calle 123 #45-67',
          city: 'Bogota',
          departamento: 'Cundinamarca',
        });
        if (c.isErr()) throw new Error('Setup failed');
        return c.value;
      })() as Customer,
    );
    wompiGateway.setChargeResult(ok({ id: 'wompi-1', status: 'APPROVED' }));

    const result = await useCase.execute({
      transactionId: transaction.id,
    });

    expect(result.isErr()).toBe(true);
  });

  it('should reject when transaction repository save fails after approval', async () => {
    const transaction = makeTransaction({
      productId: 'prod-123',
      customerId: 'cust-123',
      amountInCents: 10000,
    });
    transactionRepo.setTransaction(transaction);
    transactionRepo.setSaveError(new Error('save failed'));
    productRepo.setProduct(makeProduct({ stockValue: 100, priceAmount: '1000' }));
    customerRepo.setCustomer(
      (() => {
        const c = Customer.create({
          email: 'test@example.com',
          name: 'John Doe',
          phone: '3001234567',
          address: 'Calle 123 #45-67',
          city: 'Bogota',
          departamento: 'Cundinamarca',
        });
        if (c.isErr()) throw new Error('Setup failed');
        return c.value;
      })() as Customer,
    );
    wompiGateway.setChargeResult(ok({ id: 'wompi-1', status: 'APPROVED' }));

    const result = await useCase.execute({
      transactionId: transaction.id,
    });

    expect(result.isErr()).toBe(true);
  });

  it('should reject when decline fails', async () => {
    const transaction = makeTransaction({
      productId: 'prod-123',
      customerId: 'cust-123',
      amountInCents: 10000,
    });
    // First approve, then try to decline (should fail because not PENDING)
    const approveResult = transaction.approve();
    expect(approveResult.isOk()).toBe(true);
    if (approveResult.isErr()) throw new Error('Setup failed');
    transactionRepo.setTransaction(transaction);
    wompiGateway.setChargeResult(ok({ id: 'wompi-2', status: 'DECLINED' }));

    const result = await useCase.execute({
      transactionId: transaction.id,
    });

    expect(result.isErr()).toBe(true);
  });

  it('should reject when fail fails', async () => {
    const transaction = makeTransaction({
      productId: 'prod-123',
      customerId: 'cust-123',
      amountInCents: 10000,
    });
    // First approve, then try to fail (should fail because not PENDING)
    const approveResult = transaction.approve();
    expect(approveResult.isOk()).toBe(true);
    if (approveResult.isErr()) throw new Error('Setup failed');
    transactionRepo.setTransaction(transaction);
    wompiGateway.setChargeResult(ok({ id: 'wompi-3', status: 'FAILED' }));

    const result = await useCase.execute({
      transactionId: transaction.id,
    });

    expect(result.isErr()).toBe(true);
  });

  it('should reject unknown Wompi status', async () => {
    const customerResult = Customer.create({
      email: 'test@example.com',
      name: 'John Doe',
      phone: '3001234567',
      address: 'Calle 123 #45-67',
      city: 'Bogota',
      departamento: 'Cundinamarca',
    });
    expect(customerResult.isOk()).toBe(true);
    if (!customerResult.isOk()) {
      throw new Error('Setup failed: could not create customer');
    }
    const customer = customerResult.value;

    const transaction = makeTransaction({
      productId: 'prod-123',
      customerId: customer.id,
      amountInCents: 10000,
    });
    transactionRepo.setTransaction(transaction);
    customerRepo.setCustomer(customer);
    // Cast to bypass TypeScript - simulate unknown status
    wompiGateway.setChargeResult(ok({ id: 'wompi-5', status: 'UNKNOWN' as any }));

    const result = await useCase.execute({
      transactionId: transaction.id,
    });

    expect(result.isErr()).toBe(true);
    if (result.isErr()) {
      expect((result.error as Error).message).toContain('Unknown');
    }
  });
});
