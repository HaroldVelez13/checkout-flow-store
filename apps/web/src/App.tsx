import { useState } from 'react';
import { BrowserRouter, useNavigate } from 'react-router-dom';
import { Provider } from 'react-redux';
import { store, persistor } from './store';
import { PersistGate } from 'redux-persist/integration/react';
import { ProductPage } from './components/ProductPage';
import { CardDeliveryModal } from './components/CardDeliveryModal';
import { BackdropSummary } from './components/BackdropSummary';
import { StatusPage } from './components/StatusPage';
import { setScreen } from './slices/uiSlice';
import { useDispatch, useSelector } from 'react-redux';
import type { RootState } from './store';

function AppRouter() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const screen = useSelector((state: RootState) => state.ui.screen);
  const transaction = useSelector((state: RootState) => state.transaction);
  const [showModal, setShowModal] = useState(false);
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
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setSelectedProduct(null);
  };

  const handleOrderComplete = () => {
    setShowModal(false);
    setSelectedProduct(null);
    navigate('/');
  };

  return (
    <div className="app">
      {screen === 'products' && (
        <ProductPage onAddToCart={handleAddToCart} />
      )}
      {screen === 'cardDelivery' && showModal && selectedProduct && (
        <CardDeliveryModal
          onClose={handleCloseModal}
          productId={selectedProduct.id}
          quantity={selectedProduct.quantity}
        />
      )}
      {screen === 'summary' && (
        <BackdropSummary
          onProceed={() => {
            dispatch(setScreen('products'));
            navigate('/');
          }}
        />
      )}
      {screen === 'status' && transaction.id && (
        <StatusPage
          transactionId={transaction.id}
          onComplete={handleOrderComplete}
        />
      )}
      {screen === null && (
        <ProductPage onAddToCart={handleAddToCart} />
      )}
    </div>
  );
}

export default function App() {
  return (
    <Provider store={store}>
      <PersistGate loading={null} persistor={persistor}>
        <BrowserRouter>
          <AppRouter />
        </BrowserRouter>
      </PersistGate>
    </Provider>
  );
}
