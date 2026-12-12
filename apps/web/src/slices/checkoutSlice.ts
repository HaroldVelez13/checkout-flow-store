/**
 * Checkout slice - estado del proceso de pago.
 * Almacena deliveryData (datos de entrega Colombia) y el estado del pago.
 * Pure helpers, early returns.
 */

import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

export interface DeliveryData {
  customerName: string;
  email: string;
  phoneNumber: string;
  addressLine1: string;
  city: string;
  department: string;
  notes: string;
}

export interface CheckoutState {
  deliveryData: DeliveryData | null;
  step: number;
  acceptanceToken: string | null;
}

const initialState: CheckoutState = {
  deliveryData: null,
  step: 1,
  acceptanceToken: null,
};

export const checkoutSlice = createSlice({
  name: 'checkout',
  initialState,
  reducers: {
    setDeliveryData: (state, action: PayloadAction<DeliveryData>) => {
      state.deliveryData = action.payload;
    },
    clearDeliveryData: (state) => {
      state.deliveryData = null;
    },
    setStep: (state, action: PayloadAction<number>) => {
      state.step = Math.min(Math.max(action.payload, 1), 5);
    },
    nextStep: (state) => {
      if (state.step < 5) state.step += 1;
    },
    prevStep: (state) => {
      if (state.step > 1) state.step -= 1;
    },
    resetCheckout: (state) => {
      state.deliveryData = null;
      state.step = 1;
      state.acceptanceToken = null;
    },
    setAcceptanceToken: (state, action: PayloadAction<string>) => {
      state.acceptanceToken = action.payload;
    },
  },
});

export const {
  setDeliveryData,
  clearDeliveryData,
  setStep,
  nextStep,
  prevStep,
  resetCheckout,
  setAcceptanceToken,
} = checkoutSlice.actions;

export const selectDeliveryData = (state: { checkout: CheckoutState }) =>
  state.checkout.deliveryData;
export const selectCheckoutStep = (state: { checkout: CheckoutState }) =>
  state.checkout.step;
export const selectAcceptanceToken = (state: { checkout: CheckoutState }) =>
  state.checkout.acceptanceToken;

export default checkoutSlice.reducer;
