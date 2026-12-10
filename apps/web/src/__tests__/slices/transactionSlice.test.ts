import { transactionSlice, setTransaction, clearTransaction } from '../../slices/transactionSlice';

describe('transactionSlice', () => {
  it('should set transaction fields', () => {
    const state = transactionSlice.reducer(
      { id: null, reference: null, amountInCents: null, currency: null, status: null, productId: null, customerId: null },
      setTransaction({ id: 'txn-1', reference: 'REF-1', amountInCents: 10000, currency: 'COP', status: 'PENDING', productId: 'prod-1', customerId: 'cust-1' }),
    );
    expect(state.id).toBe('txn-1');
    expect(state.reference).toBe('REF-1');
    expect(state.amountInCents).toBe(10000);
    expect(state.currency).toBe('COP');
    expect(state.status).toBe('PENDING');
    expect(state.productId).toBe('prod-1');
    expect(state.customerId).toBe('cust-1');
  });

  it('should partially update transaction fields', () => {
    const state = transactionSlice.reducer(
      { id: 'txn-1', reference: null, amountInCents: null, currency: null, status: null, productId: null, customerId: null },
      setTransaction({ status: 'APPROVED' }),
    );
    expect(state.id).toBe('txn-1');
    expect(state.status).toBe('APPROVED');
  });

  it('should clear transaction', () => {
    const state = transactionSlice.reducer(
      { id: 'txn-1', reference: 'REF-1', amountInCents: 10000, currency: 'COP', status: 'PENDING', productId: 'prod-1', customerId: 'cust-1' },
      clearTransaction(),
    );
    expect(state.id).toBeNull();
    expect(state.reference).toBeNull();
    expect(state.amountInCents).toBeNull();
    expect(state.currency).toBeNull();
    expect(state.status).toBeNull();
    expect(state.productId).toBeNull();
    expect(state.customerId).toBeNull();
  });
});
