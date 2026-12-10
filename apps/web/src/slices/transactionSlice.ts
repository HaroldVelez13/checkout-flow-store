import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

export interface TransactionState {
  id: string | null;
  reference: string | null;
  amountInCents: number | null;
  currency: string | null;
  status: string | null;
  productId: string | null;
  customerId: string | null;
}

const initialState: TransactionState = {
  id: null,
  reference: null,
  amountInCents: null,
  currency: null,
  status: null,
  productId: null,
  customerId: null,
};

export const transactionSlice = createSlice({
  name: 'transaction',
  initialState,
  reducers: {
    setTransaction: (
      state,
      action: PayloadAction<Partial<TransactionState>>,
    ) => {
      if (action.payload.id !== undefined) state.id = action.payload.id;
      if (action.payload.reference !== undefined)
        state.reference = action.payload.reference;
      if (action.payload.amountInCents !== undefined)
        state.amountInCents = action.payload.amountInCents;
      if (action.payload.currency !== undefined)
        state.currency = action.payload.currency;
      if (action.payload.status !== undefined)
        state.status = action.payload.status;
      if (action.payload.productId !== undefined)
        state.productId = action.payload.productId;
      if (action.payload.customerId !== undefined)
        state.customerId = action.payload.customerId;
    },
    clearTransaction: (state) => {
      state.id = null;
      state.reference = null;
      state.amountInCents = null;
      state.currency = null;
      state.status = null;
      state.productId = null;
      state.customerId = null;
    },
  },
});

export const { setTransaction, clearTransaction } = transactionSlice.actions;
