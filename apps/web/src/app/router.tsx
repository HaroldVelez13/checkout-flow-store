/**
 * AppRouter - composes feature pages based on UI screen state.
 * Only app/ composes features; features never import each other.
 */

import { useCheckoutFlow } from '@/features/checkout/hooks/useCheckoutFlow.js';
import { ProductPage } from '@/features/product/ui/ProductPage.js';
import { CardDeliveryModal } from '@/features/checkout/ui/CardDeliveryModal.js';
import { BackdropSummary } from '@/features/checkout/ui/BackdropSummary.js';
import { StatusPage } from '@/features/checkout/ui/StatusPage.js';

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
          onProceed={handleProceedFromSummary}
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
