/**
 * PaymentForm - main payment form layout (Apple/Stripe/Linear style).
 * Grid: 1fr (CardForm) + 380px (OrderSummary sticky). order-1/2 on mobile.
 * Pure presentational: same props => same output.
 */

import { useSelector } from 'react-redux';
import { selectCartItems } from '@/features/cart/cartSlice';
import { CardForm } from '@/features/checkout/components/CardForm';
import { OrderSummary } from '@/features/checkout/components/OrderSummary';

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

  const subtotalCents = cartItems.reduce(
    (sum, item) => sum + (item.priceCents || 0) * item.quantity,
    0,
  );
  const feeCents = Math.round(subtotalCents * 0.015);
  const computedTotal = subtotalCents + feeCents;

  return (
    <form
      autoComplete="off"
      noValidate
      data-lpignore="true"
      data-form-type="other"
      className="w-full px-4 sm:px-6 lg:px-8 py-4 sm:py-6 lg:py-10"
    >
      <div className="grid grid-cols-1 gap-6 sm:gap-8 lg:grid-cols-[1fr_380px] lg:gap-8">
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
            isLoading={isLoading}
            onSubmit={onSubmit}
            isFormValid={isFormValid}
            onEasterEggFill={onEasterEggFill}
            rateLimitSeconds={rateLimitSeconds}
          />
        </div>

        {/* Right: Sticky OrderSummary */}
        <div className="order-2 lg:order-2 lg:sticky lg:top-4 h-fit">
          <OrderSummary
            items={cartItems}
            subtotalCents={subtotalCents}
            feeCents={feeCents}
            totalCents={computedTotal}
          />
        </div>
      </div>
    </form>
  );
}

export default PaymentForm;
