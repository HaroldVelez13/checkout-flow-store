import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

export type Screen = 'products' | 'cardDelivery' | 'summary' | 'status' | null;

export interface UiState {
  screen: Screen;
  loading: boolean;
  error: string | null;
  modalOpen: boolean;
  paymentForm: {
    cardNumber: string;
    cardHolder: string;
    expMonth: string;
    expYear: string;
    cvc: string;
    customerName: string;
    addressLine1: string;
    city: string;
    phoneNumber: string;
    country: string;
    acceptTerms: boolean;
  } | null;
}

const initialState: UiState = {
  screen: 'products',
  loading: false,
  error: null,
  modalOpen: false,
  paymentForm: null,
};

export const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    setScreen: (state, action: PayloadAction<Screen>) => {
      state.screen = action.payload;
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.loading = action.payload;
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    },
    openModal: (state) => {
      state.modalOpen = true;
    },
    closeModal: (state) => {
      state.modalOpen = false;
    },
    setPaymentForm: (state, action: PayloadAction<UiState['paymentForm']>) => {
      state.paymentForm = action.payload;
    },
    clearPaymentForm: (state) => {
      state.paymentForm = null;
    },
  },
});

export const {
  setScreen,
  setLoading,
  setError,
  openModal,
  closeModal,
  setPaymentForm,
  clearPaymentForm,
} = uiSlice.actions;
