import { useDispatch, useSelector } from 'react-redux';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { setScreen } from '@/slices/uiSlice.js';
import type { RootState } from '@/store.js';
import { setTransaction } from '@/slices/transactionSlice.js';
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
    totalAmount: number;
    currency: string;
  } | null>(null);

  const handleAddToCart = (
    id: string,
    quantity: number,
    totalAmount: number,
    currency: string,
  ) => {
    setSelectedProduct({ id, quantity, totalAmount, currency });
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
          productId={selectedProduct.id}
          quantity={selectedProduct.quantity}
        />
      ) : null}
      {screen === 'summary' && transaction.id ? (
        <BackdropSummary
          onProceed={() => {
            dispatch(setTransaction({ id: transaction.id }));
            dispatch(clearCart());
            dispatch(setScreen('products'));
            navigate('/');
          }}
          transactionId={transaction.id}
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
