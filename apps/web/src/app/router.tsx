import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { ProductPage } from '@/features/checkout/ui/ProductPage.js';
import { CardDeliveryModal } from '@/features/checkout/ui/CardDeliveryModal.js';
import { BackdropSummary } from '@/features/checkout/ui/BackdropSummary.js';
import { StatusPage } from '@/features/checkout/ui/StatusPage.js';

export function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<ProductPage onAddToCart={() => {}} />} />
        <Route
          path="/card-delivery"
          element={
            <CardDeliveryModal
              onClose={() => {}}
              _productId=""
              _quantity={0}
              _unitPriceCents={0}
              _currency="COP"
            />
          }
        />
        <Route
          path="/summary"
          element={
            <BackdropSummary
              onProceed={() => {}}
              transactionId=""
              quantity={0}
              unitPriceCents={0}
              currency="COP"
            />
          }
        />
        <Route
          path="/status"
          element={
            <StatusPage
              onComplete={() => {}}
              transactionId=""
            />
          }
        />
      </Routes>
    </BrowserRouter>
  );
}
