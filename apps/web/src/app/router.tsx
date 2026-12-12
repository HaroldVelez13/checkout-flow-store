/**
 * AppRouter - rutas de la aplicación con flujo de checkout 5 pasos.
 * Usa React Router (Routes/Route) dentro de BrowserRouter (main.tsx).
 * Cada página de checkout va envuelta en Layout con el CheckoutStepper.
 */

import { Routes, Route, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { ProductPage } from '@/features/product/ui/ProductPage';
import { CartPage } from '@/features/cart/ui/CartPage';
import { DeliveryForm } from '@/features/checkout/ui/DeliveryForm';
import { CardForm } from '@/features/checkout/ui/CardForm';
import { OrderSummary } from '@/features/checkout/ui/OrderSummary';
import { CardDeliveryModal } from '@/features/checkout/ui/CardDeliveryModal';
import { BackdropSummary } from '@/features/checkout/ui/BackdropSummary';
import { StatusPage } from '@/features/checkout/ui/StatusPage';
import { Layout } from './Layout';
import { CheckoutStepper } from '@/features/checkout/ui/CheckoutStepper';
import { useCheckoutFlow } from '@/features/checkout/hooks/useCheckoutFlow';
import { setStep, selectDeliveryData } from '@/slices/checkoutSlice';
import { setTransaction } from '@/slices/transactionSlice';
import { createTransaction, payTransaction } from '@/features/checkout/infra/transaction.api';
import type { RootState } from '@/store';

function CheckoutPage({ currentStep, children }: { currentStep: number; children: React.ReactNode }) {
  return (
    <Layout>
      <CheckoutStepper currentStep={currentStep} />
      <main className="flex-1">{children}</main>
    </Layout>
  );
}

export function AppRouter() {
  const {
    screen,
    transaction,
    selectedProduct,
    handleAddToCart,
    handleCloseModal,
    handleOrderComplete,
    handleProceedFromSummary,
  } = useCheckoutFlow();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const cartItems = useSelector((state: RootState) => state.cart.items);
  const deliveryData = useSelector(selectDeliveryData);

  return (
    <div className="app min-h-screen bg-[#F9FAFB]">
      {screen === 'products' || screen === null ? (
        <Routes>
          <Route path="/" element={<ProductPage onAddToCart={handleAddToCart} />} />
          <Route
            path="/cart"
            element={
              <CheckoutPage currentStep={2}>
                <CartPage />
              </CheckoutPage>
            }
          />
          <Route
            path="/delivery"
            element={
              <CheckoutPage currentStep={3}>
                <DeliveryForm onComplete={() => dispatch(setStep(4))} />
              </CheckoutPage>
            }
          />
          <Route
            path="/payment"
            element={
              <CheckoutPage currentStep={4}>
                <CardForm
                  isLoading={false}
                  onSubmit={async () => {
                    if (!deliveryData) return;
                    const item = cartItems[0];
                    if (!item) return;
                    const result = await createTransaction({
                      productId: item.productId,
                      quantity: item.quantity,
                      customerEmail: deliveryData.email,
                      customerName: deliveryData.customerName,
                      acceptanceToken: 'acceptance_token_mock',
                    });
                    if (result.isErr()) return;
                    const txn = result.value;
                    const payResult = await payTransaction(txn.id, {
                      transactionId: txn.id,
                      cardToken: 'tok_visa',
                      installments: 1,
                    });
                    if (payResult.isErr()) return;
                    dispatch(
                      setTransaction({
                        id: txn.id,
                        reference: txn.reference,
                        amountInCents: txn.amountInCents,
                        currency: txn.currency,
                        status: txn.status,
                        productId: txn.productId,
                        customerId: txn.customerId,
                      }),
                    );
                    dispatch(setStep(5));
                    navigate('/summary');
                  }}
                />
              </CheckoutPage>
            }
          />
          <Route
            path="/summary"
            element={
              <CheckoutPage currentStep={5}>
                <OrderSummary onContinue={handleProceedFromSummary} />
              </CheckoutPage>
            }
          />
        </Routes>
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
