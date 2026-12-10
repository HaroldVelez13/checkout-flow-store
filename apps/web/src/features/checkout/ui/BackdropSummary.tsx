import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Icon } from '@/shared/ui/Icon.js';
import { useTransactionStatus } from '../hooks/useTransactionStatus.js';
import { clearTransaction } from '@/slices/transactionSlice.js';
import { clearCart } from '@/slices/cartSlice.js';
import { setScreen } from '@/slices/uiSlice.js';
import { Button } from '@/shared/ui/Button.js';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/shared/ui/Card.js';
import { Collapsible } from '@/shared/ui/Collapsible.tsx';
import { RollingDigit } from '@/shared/ui/RollingDigit.tsx';
import type { RootState } from '@/store.js';
import {
  calculateBaseFee,
  calculateDeliveryFee,
  calculateTotal,
  formatMoneyCents,
} from '@/features/checkout/domain/fees.js';
import { FREE_DELIVERY_THRESHOLD_CENTS } from '@/shared/constants/fees.js';

interface BackdropSummaryProps {
  onProceed: () => void;
  transactionId: string;
  quantity: number;
  unitPriceCents: number;
  currency: string;
}

const DELIVERY_CITY = 'bogota';

export function BackdropSummary({
  onProceed,
  transactionId,
  quantity,
  unitPriceCents,
  currency = 'COP',
}: BackdropSummaryProps) {
  void onProceed;
  void currency;
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const paymentForm = useSelector(
    (state: RootState) => state.ui.paymentForm,
  );

  const { data: transaction, isLoading } = useTransactionStatus(transactionId);

  const productAmountCents = unitPriceCents * quantity;
  const baseFeeCents = calculateBaseFee(productAmountCents);
  const deliveryFeeCents = calculateDeliveryFee(
    productAmountCents,
    paymentForm?.city ?? DELIVERY_CITY,
  );
  const totalCents = calculateTotal(
    productAmountCents,
    baseFeeCents,
    deliveryFeeCents,
  );

  const isFreeDelivery =
    productAmountCents >= FREE_DELIVERY_THRESHOLD_CENTS;
  const deliveryCityName =
    paymentForm?.city ?? DELIVERY_CITY;

  const handleBack = () => {
    dispatch(clearTransaction());
    dispatch(clearCart());
    navigate('/');
  };

  const handlePay = async () => {
    dispatch(setScreen('status'));
    navigate('/status');
  };

  if (isLoading || !transaction) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-md-primary mx-auto mb-4"></div>
          <p className="text-sm text-md-onSurfaceVariant">Loading order summary...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-md-surface">
      <LayoutContainer>
        <div className="max-w-md mx-auto px-4 sm:px-6 lg:px-8">
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <Icon name="receipt" size={32} filled className="text-md-primary" />
                <CardTitle className="text-lg">Order Summary</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Order items collapsible */}
              <Collapsible
                open={true}
                trigger="Order details"
              >
                <div className="space-y-4">
                  <div className="flex items-center gap-4">
                    <div className="w-16 h-16 rounded-lg bg-md-surfaceContainer border border-md-outline overflow-hidden">
                      <img
                        src="/images/placeholder.jpg"
                        alt={transaction.productId ?? 'Product'}
                        loading="lazy"
                        decoding="async"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="flex-1">
                      <h4 className="text-sm font-medium text-md-onSurface">
                        Product #{transaction.productId}
                      </h4>
                      <p className="text-xs text-md-onSurfaceVariant">
                        Variant: Default • Qty: {quantity}
                      </p>
                    </div>
                    <span className="text-sm font-medium text-md-onSurface">
                      {formatMoneyCents(productAmountCents)}
                    </span>
                  </div>
                </div>
              </Collapsible>

              {/* Fee breakdown */}
              <div className="space-y-3 pt-2 border-t border-md-outlineVariant">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-md-onSurfaceVariant">Product amount</span>
                  <span className="font-medium text-md-onSurface">
                    {formatMoneyCents(productAmountCents)}
                  </span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-md-onSurfaceVariant">
                    Base fee (always)
                  </span>
                  <span className="font-medium text-md-onSurface">
                    {formatMoneyCents(baseFeeCents)}
                  </span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-md-onSurfaceVariant">
                    Delivery fee
                    {isFreeDelivery ? ' (free)' : ` (${deliveryCityName})`}
                  </span>
                  <span className="font-medium text-md-onSurface">
                    {deliveryFeeCents === 0 ? 'Free' : formatMoneyCents(deliveryFeeCents)}
                  </span>
                </div>
                <div className="flex items-center justify-between pt-3 border-t border-md-outline">
                  <span className="text-sm font-bold text-md-onSurface">Total</span>
                  <span className="text-lg font-bold text-md-onPrimary">
                    <RollingDigit value={totalCents} />
                  </span>
                </div>
              </div>
            </CardContent>
            <CardFooter className="space-y-3">
              <Button
                variant="outlined"
                className="min-h-[48px] w-full"
                onClick={handleBack}
                icon="arrow_back"
                iconPosition="leading"
              >
                Back to Products
              </Button>
              <Button
                className="min-h-[56px] w-full"
                onClick={handlePay}
                icon="lock"
                iconPosition="leading"
              >
                Pay
              </Button>
            </CardFooter>
          </Card>
        </div>
      </LayoutContainer>
    </div>
  );
}

function LayoutContainer({ children }: { children: React.ReactNode }) {
  return <div className="w-full">{children}</div>;
}
