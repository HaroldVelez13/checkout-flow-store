import { Transaction, TransactionStatus } from '../transaction.js';

describe('Transaction entity', () => {
  const productId = crypto.randomUUID();

  const validProps = () => ({
    reference: 'REF-001',
    amountInCents: 10000,
    productId,
  });

  it('should create a valid PENDING transaction', () => {
    const result = Transaction.create(validProps());
    expect(result.isOk()).toBe(true);
    if (result.isOk()) {
      expect(result.value.status).toBe(TransactionStatus.PENDING);
      expect(result.value.reference).toBe('REF-001');
      expect(result.value.amountInCents).toBe(10000);
      expect(result.value.currency).toBe('COP');
      expect(result.value.productId).toBe(productId);
      expect(result.value.createdAt).toBeInstanceOf(Date);
      expect(result.value.updatedAt).toBeInstanceOf(Date);
    }
  });

  it('should reject an empty reference', () => {
    const result = Transaction.create({ ...validProps(), reference: '   ' });
    expect(result.isErr()).toBe(true);
    if (result.isErr()) {
      expect(result.error.kind).toBe('invalid_reference');
    }
  });

  it('should reject a zero or negative amount', () => {
    const zeroResult = Transaction.create({ ...validProps(), amountInCents: 0 });
    expect(zeroResult.isErr()).toBe(true);
    if (zeroResult.isErr()) {
      expect(zeroResult.error.kind).toBe('invalid_amount');
    }

    const negativeResult = Transaction.create({ ...validProps(), amountInCents: -500 });
    expect(negativeResult.isErr()).toBe(true);
    if (negativeResult.isErr()) {
      expect(negativeResult.error.kind).toBe('invalid_amount');
    }
  });

  it('should approve a PENDING transaction', () => {
    const createResult = Transaction.create(validProps());
    expect(createResult.isOk()).toBe(true);
    if (!createResult.isOk()) {
      throw new Error('Setup failed');
    }

    const result = createResult.value.approve();
    expect(result.isOk()).toBe(true);
    if (result.isOk()) {
      expect(result.value.status).toBe(TransactionStatus.APPROVED);
      expect(result.value.updatedAt).toBeInstanceOf(Date);
    }
  });

  it('should reject approving a transaction that is not PENDING', () => {
    const createResult = Transaction.create(validProps());
    expect(createResult.isOk()).toBe(true);
    if (!createResult.isOk()) {
      throw new Error('Setup failed');
    }

    const approved = createResult.value.approve();
    expect(approved.isOk()).toBe(true);

    const again = approved.isOk() ? approved.value.approve() : undefined;
    expect(again?.isErr()).toBe(true);
    if (again?.isErr()) {
      expect(again.error.kind).toBe('invalid_transition');
    }
  });
});
