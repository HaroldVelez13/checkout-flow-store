/**
 * Cart slice - Redux state for the shopping cart.
 * Items carry product details so the cart page is self-contained.
 * Selectors: cartCount (sum of quantities), cartTotal (cents).
 * Pure helpers, no let, early returns.
 */

import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { RootState } from '@/store';

export interface CartItem {
  productId: string;
  name: string;
  priceCents: number;
  currency: string;
  imageUrl: string;
  stock: number;
  quantity: number;
}

export interface CartState {
  items: CartItem[];
}

const initialState: CartState = { items: [] };

export const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    addItem: (state, action: PayloadAction<{
      productId: string;
      name: string;
      priceCents: number;
      currency: string;
      imageUrl: string;
      stock: number;
      quantity?: number;
    }>) => {
      const { productId, name, priceCents, currency, imageUrl, stock, quantity = 1 } = action.payload;
      const qty = Math.min(Math.max(quantity, 1), stock);
      const existing = state.items.find((item) => item.productId === productId);
      if (existing) {
        existing.quantity = Math.min(existing.quantity + qty, stock);
        return;
      }
      state.items.push({ productId, name, priceCents, currency, imageUrl, stock, quantity: qty });
    },
    removeItem: (state, action: PayloadAction<string>) => {
      state.items = state.items.filter((item) => item.productId !== action.payload);
    },
    updateQuantity: (state, action: PayloadAction<{ productId: string; quantity: number }>) => {
      const { productId, quantity } = action.payload;
      const item = state.items.find((item) => item.productId === productId);
      if (!item) return;
      item.quantity = Math.min(Math.max(quantity, 1), item.stock);
    },
    clearCart: (state) => {
      state.items = [];
    },
    setCart: (state, action: PayloadAction<CartItem[]>) => {
      state.items = action.payload;
    },
  },
});

export const { addItem, removeItem, updateQuantity, clearCart, setCart } = cartSlice.actions;

export const selectCartItems = (state: RootState) => state.cart.items;
export const selectCartCount = (state: RootState) =>
  state.cart.items.reduce((sum, item) => sum + item.quantity, 0);
export const selectCartTotal = (state: RootState) =>
  state.cart.items.reduce((sum, item) => sum + (item.priceCents || 0) * item.quantity, 0);

export default cartSlice.reducer;
