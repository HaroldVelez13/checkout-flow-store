/**
 * PaymentForm - main payment form layout (Apple/Stripe/Linear style).
 * Grid: 1fr (CardForm) + 380px (OrderSummary sticky). order-1/2 on mobile.
 * Pure presentational: same props => same output.
 */

import { useSelector } from 'react-redux';
import { selectCartItems } from '@/features/cart/cartSlice';
import { selectDeliveryData } from '@/slices/checkoutSlice';
import { CardForm } from '@/features/checkout/components/CardForm';
import { OrderSummary } from '@/features/checkout/components/OrderSummary';
import {
  calculateBaseFee,
  calculateDeliveryFee,
  calculateTotal,
  calculateWompiFee,
} from '@/features/checkout/domain/fees';

interface PaymentFormProps {
  cardNumber: string;
  cardHolder: string;
  expMonth: string;
  expYear: string;
  cvc: string;
  errors: Record<string, string>;
  onCardNumberChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onExpiryChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onCvcChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onHolderChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  isLoading: boolean;
  onSubmit: () => void;
  isFormValid: boolean;
  onEasterEggFill?: () => void;
  rateLimitSeconds?: number;
}

export function PaymentForm({
  cardNumber,
  cardHolder,
  expMonth,
  expYear,
  cvc,
  errors,
  onCardNumberChange,
  onExpiryChange,
  onCvcChange,
  onHolderChange,
  isLoading,
  onSubmit,
  isFormValid,
  onEasterEggFill,
  rateLimitSeconds,
}: PaymentFormProps) {
  const cartItems = useSelector(selectCartItems);
  const deliveryData = useSelector(selectDeliveryData);

  const subtotalCents = cartItems.reduce(
    (sum, item) => sum + (item.priceCents || 0) * item.quantity,
    0,
  );
  const baseFeeCents = calculateBaseFee(subtotalCents);
  const wompiFeeCents = calculateWompiFee(subtotalCents);
  const deliveryFeeCents = calculateDeliveryFee(
    subtotalCents,
    deliveryData?.city ?? 'Bogotá',
  );
  const computedTotal = calculateTotal(
    subtotalCents,
    baseFeeCents,
    wompiFeeCents,
    deliveryFeeCents,
  );

  return (
    <form
      autoComplete="off"
      noValidate
      data-lpignore="true"
      data-form-type="other"
      className="w-full px-4 sm:px-6 lg:px-8 py-4 sm:py-6 lg:py-10"
    >
      <div className="grid grid-cols-1 gap-6 sm:gap-8 lg:grid-cols-[1.3fr_0.7fr] lg:gap-8">
        {/* Left: CardForm */}
        <div className="order-1 lg:order-1">
          <CardForm
            cardNumber={cardNumber}
            cardHolder={cardHolder}
            expMonth={expMonth}
            expYear={expYear}
            cvc={cvc}
            errors={errors}
            onCardNumberChange={onCardNumberChange}
            onExpiryChange={onExpiryChange}
            onCvcChange={onCvcChange}
            onHolderChange={onHolderChange}
            onEasterEggFill={onEasterEggFill}
            rateLimitSeconds={rateLimitSeconds}
          />
        </div>

        {/* Right: Sticky OrderSummary with Pay button */}
        <div className="order-2 lg:order-2 lg:sticky lg:top-0 h-fit">
          <OrderSummary
            items={cartItems}
            subtotalCents={subtotalCents}
            baseFeeCents={baseFeeCents}
            wompiFeeCents={wompiFeeCents}
            deliveryFeeCents={deliveryFeeCents}
            totalCents={computedTotal}
            onSubmit={onSubmit}
            isFormValid={isFormValid}
            isLoading={isLoading}
          />
        </div>
      </div>
    </form>
  );
}

export default PaymentForm;
