import { Transaction, TransactionStatus } from '../entities/transaction.entity.js';

describe('Transaction entity', () => {
  const productId = crypto.randomUUID();

  const validProps = () => ({
    reference: 'REF-001',
    amountInCents: 10000,
    quantity: 1,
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

  it('should always create PENDING regardless of status prop', () => {
    const result = Transaction.create({ ...validProps(), status: TransactionStatus.APPROVED });
    expect(result.isOk()).toBe(true);
    if (result.isOk()) {
      expect(result.value.status).toBe(TransactionStatus.PENDING);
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

    const transaction = createResult.value;
    const result = transaction.approve();
    expect(result.isOk()).toBe(true);
    expect(transaction.status).toBe(TransactionStatus.APPROVED);
    expect(transaction.updatedAt).toBeInstanceOf(Date);
  });

  it('should reject approving a transaction that is not PENDING', () => {
    const createResult = Transaction.create(validProps());
    expect(createResult.isOk()).toBe(true);
    if (!createResult.isOk()) {
      throw new Error('Setup failed');
    }

    const transaction = createResult.value;
    const approved = transaction.approve();
    expect(approved.isOk()).toBe(true);

    const again = transaction.approve();
    expect(again.isErr()).toBe(true);
    if (again.isErr()) {
      expect(again.error.kind).toBe('invalid_transition');
    }
  });

  it('should decline a PENDING transaction', () => {
    const createResult = Transaction.create(validProps());
    expect(createResult.isOk()).toBe(true);
    if (!createResult.isOk()) {
      throw new Error('Setup failed');
    }

    const transaction = createResult.value;
    const result = transaction.decline();
    expect(result.isOk()).toBe(true);
    expect(transaction.status).toBe(TransactionStatus.DECLINED);
  });

  it('should reject declining a transaction that is not PENDING', () => {
    const createResult = Transaction.create(validProps());
    expect(createResult.isOk()).toBe(true);
    if (!createResult.isOk()) {
      throw new Error('Setup failed');
    }

    const transaction = createResult.value;
    transaction.approve();

    const result = transaction.decline();
    expect(result.isErr()).toBe(true);
    if (result.isErr()) {
      expect(result.error.kind).toBe('invalid_transition');
    }
  });

  it('should fail a PENDING transaction', () => {
    const createResult = Transaction.create(validProps());
    expect(createResult.isOk()).toBe(true);
    if (!createResult.isOk()) {
      throw new Error('Setup failed');
    }

    const transaction = createResult.value;
    const result = transaction.fail();
    expect(result.isOk()).toBe(true);
    expect(transaction.status).toBe(TransactionStatus.FAILED);
  });

  it('should reject failing a transaction that is not PENDING', () => {
    const createResult = Transaction.create(validProps());
    expect(createResult.isOk()).toBe(true);
    if (!createResult.isOk()) {
      throw new Error('Setup failed');
    }

    const transaction = createResult.value;
    transaction.approve();

    const result = transaction.fail();
    expect(result.isErr()).toBe(true);
    if (result.isErr()) {
      expect(result.error.kind).toBe('invalid_transition');
    }
  });

  it('should void a PENDING transaction', () => {
    const createResult = Transaction.create(validProps());
    expect(createResult.isOk()).toBe(true);
    if (!createResult.isOk()) {
      throw new Error('Setup failed');
    }

    const transaction = createResult.value;
    const result = transaction.void();
    expect(result.isOk()).toBe(true);
    expect(transaction.status).toBe(TransactionStatus.VOIDED);
  });

  it('should reject voiding a transaction that is not PENDING', () => {
    const createResult = Transaction.create(validProps());
    expect(createResult.isOk()).toBe(true);
    if (!createResult.isOk()) {
      throw new Error('Setup failed');
    }

    const transaction = createResult.value;
    transaction.approve();

    const result = transaction.void();
    expect(result.isErr()).toBe(true);
    if (result.isErr()) {
      expect(result.error.kind).toBe('invalid_transition');
    }
  });

  it('isFinal should return false for PENDING', () => {
    const createResult = Transaction.create(validProps());
    expect(createResult.isOk()).toBe(true);
    if (!createResult.isOk()) {
      throw new Error('Setup failed');
    }

    expect(createResult.value.isFinal()).toBe(false);
  });

  it('isFinal should return true for APPROVED', () => {
    const createResult = Transaction.create(validProps());
    expect(createResult.isOk()).toBe(true);
    if (!createResult.isOk()) {
      throw new Error('Setup failed');
    }

    createResult.value.approve();
    expect(createResult.value.isFinal()).toBe(true);
  });

  it('isFinal should return true for DECLINED', () => {
    const createResult = Transaction.create(validProps());
    expect(createResult.isOk()).toBe(true);
    if (!createResult.isOk()) {
      throw new Error('Setup failed');
    }

    createResult.value.decline();
    expect(createResult.value.isFinal()).toBe(true);
  });

  it('isFinal should return true for FAILED', () => {
    const createResult = Transaction.create(validProps());
    expect(createResult.isOk()).toBe(true);
    if (!createResult.isOk()) {
      throw new Error('Setup failed');
    }

    createResult.value.fail();
    expect(createResult.value.isFinal()).toBe(true);
  });

  it('isFinal should return true for VOIDED', () => {
    const createResult = Transaction.create(validProps());
    expect(createResult.isOk()).toBe(true);
    if (!createResult.isOk()) {
      throw new Error('Setup failed');
    }

    createResult.value.void();
    expect(createResult.value.isFinal()).toBe(true);
  });

  it('restore should create a transaction with non-PENDING status', () => {
    const result = Transaction.restore({
      ...validProps(),
      status: TransactionStatus.APPROVED,
      id: 'restored-123',
    });
    expect(result.isOk()).toBe(true);
    if (result.isOk()) {
      expect(result.value.status).toBe(TransactionStatus.APPROVED);
      expect(result.value.id).toBe('restored-123');
    }
  });

  it('restore should reject empty reference', () => {
    const result = Transaction.restore({ ...validProps(), reference: '   ' });
    expect(result.isErr()).toBe(true);
    if (result.isErr()) {
      expect(result.error.kind).toBe('invalid_reference');
    }
  });

  it('restore should reject zero or negative amount', () => {
    const result = Transaction.restore({ ...validProps(), amountInCents: 0 });
    expect(result.isErr()).toBe(true);
    if (result.isErr()) {
      expect(result.error.kind).toBe('invalid_amount');
    }
  });
});
