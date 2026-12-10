/**
 * CardForm - presentational card input form.
 * Handles card number with brand detection, expiry, CVC, card holder.
 * Pure: same props => same output. Emits onChange with form data.
 */

import { Icon } from '@/shared/ui/Icon.js';
import { detectCardBrand, isCardNumberValid } from '@/features/checkout/domain/card-validation.js';

interface CardFormProps {
  cardNumber: string;
  cardHolder: string;
  expMonth: string;
  expYear: string;
  cvc: string;
  errors: Record<string, string>;
  onCardNumberChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onFieldChange: (field: string, value: string) => void;
}

const brandIconMap: Record<string, string> = {
  visa: 'credit_card',
  mastercard: 'credit_card',
  amex: 'credit_card',
  unknown: 'credit_card',
};

export function CardForm({
  cardNumber,
  cardHolder,
  expMonth,
  expYear,
  cvc,
  errors,
  onCardNumberChange,
  onFieldChange,
}: CardFormProps) {
  const brand = detectCardBrand(cardNumber);
  const isLuhnValid = isCardNumberValid(cardNumber);

  return (
    <div className="space-y-4">
      <h3 className="text-sm font-semibold text-md-onSurfaceVariant uppercase tracking-wider">
        Card info
      </h3>

      <div className="space-y-2">
        <label className="block text-sm font-medium text-md-onSurfaceVariant">Card number</label>
        <div className="relative">
          <input
            type="text"
            autoComplete="cc-number"
            inputMode="numeric"
            value={cardNumber}
            onChange={onCardNumberChange}
            placeholder="1234 5678 9012 3456"
            maxLength={19}
            className={`w-full min-h-[48px] border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 ${
              errors.cardNumber
                ? 'border-red-500 focus:ring-red-500'
                : 'border-md-outline focus:ring-md-primary/50'
            } transition-colors`}
          />
          {brand !== 'unknown' && (
            <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1 px-2 py-1.5 rounded-lg bg-md-surfaceContainer border border-md-outline">
              <Icon name={brandIconMap[brand]} size={14} className="text-md-onSurfaceVariant" />
              <span className="text-[10px] font-medium text-md-onSurfaceVariant uppercase">
                {brand}
              </span>
            </div>
          )}
          {!isLuhnValid && cardNumber.replace(/\D/g, '').length > 0 && (
            <span className="absolute right-3 bottom-1 text-[10px] text-red-600">
              Invalid card
            </span>
          )}
          {errors.cardNumber && (
            <p className="text-[11px] text-red-600 mt-1">{errors.cardNumber}</p>
          )}
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="block text-sm font-medium text-md-onSurfaceVariant">Expiry</label>
            <div className="flex gap-2">
              <input
                type="text"
                autoComplete="cc-exp"
                inputMode="numeric"
                value={expMonth}
                onChange={(e) => onFieldChange('expMonth', e.target.value.replace(/\D/g, '').slice(0, 2))}
                placeholder="MM"
                maxLength={2}
                className={`w-full min-h-[48px] border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 ${
                  errors.expMonth
                    ? 'border-red-500 focus:ring-red-500'
                    : 'border-md-outline focus:ring-md-primary/50'
                }`}
              />
              <input
                type="text"
                autoComplete="cc-exp"
                inputMode="numeric"
                value={expYear}
                onChange={(e) => onFieldChange('expYear', e.target.value.replace(/\D/g, '').slice(0, 2))}
                placeholder="YY"
                maxLength={2}
                className={`w-full min-h-[48px] border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 ${
                  errors.expMonth
                    ? 'border-red-500 focus:ring-red-500'
                    : 'border-md-outline focus:ring-md-primary/50'
                }`}
              />
            </div>
            {errors.expMonth && <p className="text-[11px] text-red-600">{errors.expMonth}</p>}
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-medium text-md-onSurfaceVariant">CVC</label>
            <input
              type="text"
              autoComplete="cc-csc"
              inputMode="numeric"
              value={cvc}
              onChange={(e) => onFieldChange('cvc', e.target.value.replace(/\D/g, '').slice(0, 4))}
              placeholder="123"
              maxLength={4}
              className={`w-full min-h-[48px] border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 ${
                errors.cvc ? 'border-red-500 focus:ring-red-500' : 'border-md-outline focus:ring-md-primary/50'
              }`}
            />
            {errors.cvc && <p className="text-[11px] text-red-600">{errors.cvc}</p>}
          </div>
        </div>

        <div className="space-y-2">
          <label className="block text-sm font-medium text-md-onSurfaceVariant">Card holder</label>
          <input
            type="text"
            autoComplete="cc-name"
            value={cardHolder}
            onChange={(e) => onFieldChange('cardHolder', e.target.value.toUpperCase())}
            placeholder="JOHN DOE"
            className={`w-full min-h-[48px] border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 ${
              errors.cardHolder ? 'border-red-500 focus:ring-red-500' : 'border-md-outline focus:ring-md-primary/50'
            }`}
          />
          {errors.cardHolder && <p className="text-[11px] text-red-600">{errors.cardHolder}</p>}
        </div>
      </div>
    </div>
  );
}

export default CardForm;
