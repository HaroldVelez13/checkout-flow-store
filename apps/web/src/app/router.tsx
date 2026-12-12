/**
 * AppRouter - rutas de la aplicación con flujo de checkout 5 pasos.
 * Usa React Router (Routes/Route) dentro de BrowserRouter (main.tsx).
 * Cada página de checkout va envuelta en Layout con el CheckoutStepper.
 */

import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { useDispatch } from 'react-redux';
import { ProductPage } from '@/features/product/ui/ProductPage';
import { CartPage } from '@/features/cart/ui/CartPage';
import { DeliveryForm } from '@/features/checkout/ui/DeliveryForm';
import { PaymentPage } from '@/features/checkout/pages/PaymentPage';
import { SummaryPage } from '@/features/checkout/pages/SummaryPage';
import { CardDeliveryModal } from '@/features/checkout/ui/CardDeliveryModal';
import { BackdropSummary } from '@/features/checkout/ui/BackdropSummary';
import { StatusPage } from '@/features/checkout/ui/StatusPage';
import { CheckoutStepper } from '@/features/checkout/ui/CheckoutStepper';
import { useCheckoutFlow } from '@/features/checkout/hooks/useCheckoutFlow';
import { setStep } from '@/slices/checkoutSlice';

function CheckoutPage({ children }: { children: React.ReactNode }) {
  return (
    <>
      <CheckoutStepper />
      <main className="flex-1">{children}</main>
    </>
  );
}

export function AppRouter() {
  const {
    screen,
    transaction,
    selectedProduct,
    handleCloseModal,
    handleOrderComplete,
    handleProceedFromSummary,
  } = useCheckoutFlow();
  const dispatch = useDispatch();
  const location = useLocation();

  return (
    <div className="app min-h-screen bg-[#F9FAFB]">
      {screen === 'products' || screen === null ? (
        <AnimatePresence mode="wait">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            className="min-h-0"
          >
            <Routes>
              <Route path="/" element={<ProductPage />} />
              <Route
                path="/ofertas"
                element={<Navigate to="/?cat=ofertas" replace />}
              />
              <Route
                path="/cart"
                element={
                  <CheckoutPage>
                    <CartPage />
                  </CheckoutPage>
                }
              />
              <Route
                path="/delivery"
                element={
                  <CheckoutPage>
                    <DeliveryForm onComplete={() => dispatch(setStep(4))} />
                  </CheckoutPage>
                }
              />
              <Route
                path="/payment"
                element={
                  <CheckoutPage>
                    <PaymentPage />
                  </CheckoutPage>
                }
              />
              <Route
                path="/summary"
                element={
                  <CheckoutPage>
                    <SummaryPage />
                  </CheckoutPage>
                }
              />
            </Routes>
          </motion.div>
        </AnimatePresence>
      ) : null}

      {/* Modales/pantallas de flujo posterior al pago (estado uiSlice) */}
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
          onProceed={handleProceedFromSummary}
          transactionId={transaction.id}
          quantity={selectedProduct?.quantity ?? 1}
          unitPriceCents={selectedProduct?.unitPriceCents ?? 0}
          currency={selectedProduct?.currency ?? 'COP'}
        />
      ) : null}
      {screen === 'status' && transaction.id ? (
        <StatusPage onComplete={handleOrderComplete} transactionId={transaction.id} />
      ) : null}
    </div>
  );
}

export default AppRouter;
