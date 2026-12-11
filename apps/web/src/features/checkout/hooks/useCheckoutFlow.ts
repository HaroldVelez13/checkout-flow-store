/**
 * Hook for checkout flow state management.
 * Extracted from AppRouter for separation of concerns.
 * Manages selected product, navigation, and screen transitions.
 */

import { useDispatch, useSelector } from 'react-redux';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { setScreen } from '@/slices/uiSlice.js';
import type { RootState } from '@/store.js';
import { clearTransaction } from '@/slices/transactionSlice.js';
import { clearCart } from '@/features/cart/cartSlice.js';

export interface SelectedProduct {
  id: string;
  quantity: number;
  unitPriceCents: number;
  totalAmount: number;
  currency: string;
}

export function useCheckoutFlow() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const screen = useSelector((state: RootState) => state.ui.screen);
  const transaction = useSelector((state: RootState) => state.transaction);
  const [selectedProduct, setSelectedProduct] = useState<SelectedProduct | null>(
    null,
  );

  const handleAddToCart = (
    id: string,
    quantity: number,
    totalAmount: number,
    currency: string,
  ) => {
    const unitPriceCents = quantity > 0 ? totalAmount / quantity : 0;
    setSelectedProduct({ id, quantity, unitPriceCents, totalAmount, currency });
    dispatch(setScreen('cardDelivery'));
    navigate('/card-delivery');
  };

  const handleCloseModal = () => {
    setSelectedProduct(null);
    dispatch(setScreen('products'));
    navigate('/');
  };

  const handleOrderComplete = () => {
    setSelectedProduct(null);
    dispatch(setScreen('products'));
    navigate('/');
  };

  const handleProceedFromSummary = () => {
    dispatch(clearTransaction());
    dispatch(clearCart());
    dispatch(setScreen('products'));
    navigate('/');
  };

  return {
    screen,
    transaction,
    selectedProduct,
    handleAddToCart,
    handleCloseModal,
    handleOrderComplete,
    handleProceedFromSummary,
  };
}
