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
}

const initialState: CheckoutState = {
  deliveryData: null,
  step: 1,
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
} = checkoutSlice.actions;

export const selectDeliveryData = (state: { checkout: CheckoutState }) =>
  state.checkout.deliveryData;
export const selectCheckoutStep = (state: { checkout: CheckoutState }) =>
  state.checkout.step;

export default checkoutSlice.reducer;
