import { useDispatch, useSelector } from 'react-redux';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { setScreen } from '@/slices/uiSlice.js';
import type { RootState } from '@/store.js';
import { clearTransaction } from '@/slices/transactionSlice.js';
import { clearCart } from '@/slices/cartSlice.js';
import { ProductPage } from '@/features/checkout/ui/ProductPage.js';
import { CardDeliveryModal } from '@/features/checkout/ui/CardDeliveryModal.js';
import { BackdropSummary } from '@/features/checkout/ui/BackdropSummary.js';
import { StatusPage } from '@/features/checkout/ui/StatusPage.js';

export default function App() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const screen = useSelector((state: RootState) => state.ui.screen);
  const transaction = useSelector((state: RootState) => state.transaction);
  const [selectedProduct, setSelectedProduct] = useState<{
    id: string;
    quantity: number;
    unitPriceCents: number;
    totalAmount: number;
    currency: string;
  } | null>(null);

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

  return (
    <div className="app min-h-screen bg-wompi-bg">
      {screen === 'products' || screen === null ? (
        <ProductPage onAddToCart={handleAddToCart} />
      ) : null}
      {screen === 'cardDelivery' && selectedProduct ? (
        <CardDeliveryModal
          onClose={handleCloseModal}
          _productId={selectedProduct.id}
          _quantity={selectedProduct.quantity}
          _unitPriceCents={selectedProduct.unitPriceCents}
          _currency={selectedProduct.currency}
        />
      ) : null}
      {screen === 'summary' && transaction.id ? (
        <BackdropSummary
          onProceed={() => {
            dispatch(clearTransaction());
            dispatch(clearCart());
            dispatch(setScreen('products'));
            navigate('/');
          }}
          transactionId={transaction.id}
          quantity={selectedProduct?.quantity ?? 1}
          unitPriceCents={selectedProduct?.unitPriceCents ?? 0}
          currency={selectedProduct?.currency ?? 'COP'}
        />
      ) : null}
      {screen === 'status' && transaction.id ? (
        <StatusPage
          onComplete={handleOrderComplete}
          transactionId={transaction.id}
        />
      ) : null}
    </div>
  );
}
