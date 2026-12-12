/**
 * CardForm - beautiful Apple/Stripe/Linear style payment form.
 * Card preview with dark gradient, brand chip, formatted number/holder/expiry.
 * Inputs: icon right inside, h-12, rounded-xl, bg-white, border #E5E7EB,
 * focus:border-[#0F1F1A], focus:ring-2 focus:ring-[#B8FF9F]/30, shadow-sm hover:shadow-md.
 * Hidden easter egg: Info icon 4 rapid clicks <2s fills TEST_CARD (DEV/localhost only).
 */

import { useRef } from 'react';
import { Lock, Info, Calendar, User } from 'lucide-react';
import { cn } from '@/shared/lib/utils';
import {
  detectCardBrand,
  onlyDigits,
} from '@/shared/utils/card-brands';
import { CardPreview } from '@/features/checkout/components/CardPreview';

const TEST_CARD = {
  cardNumber: '4242 4242 4242 4242',
  expiryMonth: '12',
  expiryYear: '30',
  cvv: '123',
  holder: 'JUAN PEREZ',
} as const;

interface CardFormProps {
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
  isLoading?: boolean;
  onSubmit: () => void;
  isFormValid: boolean;
  onEasterEggFill?: () => void;
}

export function CardForm({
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
  isLoading = false,
  onSubmit,
  isFormValid,
  onEasterEggFill,
}: CardFormProps) {
  const brand = detectCardBrand(cardNumber);
  const digits = onlyDigits(cardNumber);
  const isLuhnValid = /^\d{13,19}$/.test(digits) && luhnCheck(digits);
  const isCardValid = digits.length >= 13 && isLuhnValid;

  const brandLabel =
    brand === 'visa'
      ? 'Visa'
      : brand === 'mastercard'
        ? 'Mastercard'
        : '';

  const brandPillColors: Record<string, string> = {
    visa: 'bg-[#1434CB]',
    mastercard: 'bg-gradient-to-r from-[#EB001B] via-[#F79E1B] to-[#EB001B]',
  };

  // Easter egg: 4 rapid clicks on info icon (< 2s), DEV/localhost only
  const clickRef = useRef({ count: 0, timer: null as ReturnType<typeof setTimeout> | null });
  const isTestMode =
    import.meta.env.DEV ||
    (typeof window !== 'undefined' &&
      (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'));

  const handleEasterEggClick = () => {
    if (!isTestMode) return;
    clickRef.current.count += 1;
    if (clickRef.current.timer) clearTimeout(clickRef.current.timer);
    clickRef.current.timer = setTimeout(() => {
      clickRef.current.count = 0;
    }, 2000);
    if (clickRef.current.count >= 4) {
      clickRef.current.count = 0;
      if (clickRef.current.timer) clearTimeout(clickRef.current.timer);

      // Fill all card fields via DOM so React controlled inputs pick up values
      const cardInput = document.querySelector('input[name="cardNumber"]') as HTMLInputElement | null;
      if (cardInput) {
        cardInput.value = TEST_CARD.cardNumber;
        cardInput.dispatchEvent(new Event('input', { bubbles: true }));
      }

      const expiryInput = document.querySelector('input[placeholder="MM"]') as HTMLInputElement | null;
      if (expiryInput) {
        expiryInput.value = TEST_CARD.expiryMonth;
        expiryInput.dispatchEvent(new Event('input', { bubbles: true }));
      }

      const yearInput = document.querySelector('input[placeholder="YY"]') as HTMLInputElement | null;
      if (yearInput) {
        yearInput.value = TEST_CARD.expiryYear;
        yearInput.dispatchEvent(new Event('input', { bubbles: true }));
      }

      const cvcInput = document.querySelector('input[placeholder="123"]') as HTMLInputElement | null;
      if (cvcInput) {
        cvcInput.value = TEST_CARD.cvv;
        cvcInput.dispatchEvent(new Event('input', { bubbles: true }));
      }

      const holderInput = document.querySelector('input[placeholder="JUAN PEREZ"]') as HTMLInputElement | null;
      if (holderInput) {
        holderInput.value = TEST_CARD.holder;
        holderInput.dispatchEvent(new Event('input', { bubbles: true }));
      }

      // Notify parent to fill delivery data if empty
      onEasterEggFill?.();
    }
  };

  function luhnCheck(digitsStr: string): boolean {
    let sum = 0;
    let alternate = false;
    for (let i = digitsStr.length - 1; i >= 0; i--) {
      let digit = parseInt(digitsStr.charAt(i), 10);
      if (alternate) {
        digit *= 2;
        if (digit > 9) digit -= 9;
      }
      sum += digit;
      alternate = !alternate;
    }
    return sum % 10 === 0;
  }

  return (
    <div className="space-y-6">
      {/* Card preview */}
      <CardPreview
        cardNumber={cardNumber}
        cardHolder={cardHolder}
        expMonth={expMonth}
        expYear={expYear}
      />

      {/* Form fields */}
      <div className="space-y-5">
        {/* Card number */}
        <div className="space-y-2">
          <label className="text-xs font-semibold tracking-wide text-[#0F1F1A] block">
            Número de tarjeta
          </label>
          <div className="relative group">
            <input
              name="cardNumber"
              type="text"
              inputMode="numeric"
              autoComplete="off"
              data-form-type="other"
              value={cardNumber}
              onChange={onCardNumberChange}
              placeholder="4242 4242 4242 4242"
              maxLength={19}
              className={cn(
                'h-12 w-full pl-4 pr-32 py-3 bg-[#F8F9F8] border border-[#E5E7EB] rounded-xl text-xs font-medium placeholder:text-[#9CA3AF] focus:bg-white focus:border-[#0F1F1A] focus:ring-2 focus:ring-[#B8FF9F]/30 outline-none transition-all shadow-sm hover:shadow-md',
                errors.cardNumber && 'border-red-500 focus:border-red-500 focus:ring-red-500/30',
              )}
            />
            {/* Brand pill + check icon on right */}
            <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-2">
              {isCardValid && brand !== 'unknown' && (
                <span className="w-6 h-6 rounded-full bg-[#22C55E] text-white text-[10px] flex items-center justify-center shadow-sm border border-white">
                  ✓
                </span>
              )}
              <span
                className={cn(
                  'h-7 px-3 rounded-full bg-white border border-[#E5E7EB] shadow-sm text-[10px] font-bold tracking-wide flex items-center',
                  brandPillColors[brand] && 'text-white border-transparent shadow-sm',
                )
              }
              >
                {brand !== 'unknown' ? brandLabel.toUpperCase() : 'VISA'}
              </span>
            </div>
            {errors.cardNumber && (
              <p className="text-[10px] text-red-500 mt-1">
                {errors.cardNumber}
              </p>
            )}
          </div>
        </div>

        {/* Expiry and CVV grid */}
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="text-xs font-semibold tracking-wide text-[#0F1F1A] block">
              Expiración
            </label>
            <div className="relative group">
              <input
                type="text"
                inputMode="numeric"
                autoComplete="off"
                data-form-type="other"
                name="expMonth"
                value={expMonth}
                onChange={onExpiryChange}
                placeholder="MM"
                maxLength={2}
                className={cn(
                  'h-12 w-full pl-4 py-3 bg-[#F8F9F8] border border-[#E5E7EB] rounded-xl text-xs font-medium placeholder:text-[#9CA3AF] focus:bg-white focus:border-[#0F1F1A] focus:ring-2 focus:ring-[#B8FF9F]/30 outline-none transition-all shadow-sm hover:shadow-md',
                  errors.expMonth && 'border-red-500 focus:border-red-500 focus:ring-red-500/30',
                )}
              />
              <Calendar
                className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#9CA3AF] group-focus-within:text-[#0F1F1A] transition-colors"
              />
              {errors.expMonth && (
                <p className="text-[10px] text-red-500 mt-1">
                  {errors.expMonth}
                </p>
              )}
            </div>
            <input
              type="text"
              inputMode="numeric"
              autoComplete="off"
              data-form-type="other"
              name="expYear"
              value={expYear}
              onChange={(e) => {
                onExpiryChange(e);
              }}
              placeholder="YY"
              maxLength={2}
              className="hidden"
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs font-semibold tracking-wide text-[#0F1F1A] block flex items-center gap-1">
              CVV
            </label>
            <div className="relative group">
              <input
                type="text"
                inputMode="numeric"
                autoComplete="off"
                data-form-type="other"
                value={cvc}
                onChange={onCvcChange}
                placeholder="123"
                maxLength={4}
                className={cn(
                  'h-12 w-full pl-4 py-3 bg-[#F8F9F8] border border-[#E5E7EB] rounded-xl text-xs font-medium placeholder:text-[#9CA3AF] focus:bg-white focus:border-[#0F1F1A] focus:ring-2 focus:ring-[#B8FF9F]/30 outline-none transition-all shadow-sm hover:shadow-md',
                  errors.cvc && 'border-red-500 focus:border-red-500 focus:ring-red-500/30',
                )}
              />
              <Lock
                className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#9CA3AF] group-focus-within:text-[#0F1F1A] transition-colors"
              />
              {errors.cvc && (
                <p className="text-[10px] text-red-500 mt-1">
                  {errors.cvc}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Card holder */}
        <div className="space-y-2">
          <label className="text-xs font-semibold tracking-wide text-[#0F1F1A] block">
            Titular de la tarjeta
          </label>
          <div className="relative group">
            <input
              type="text"
              autoComplete="off"
              data-form-type="other"
              value={cardHolder}
              onChange={onHolderChange}
              placeholder="JUAN PEREZ"
              className={cn(
                'h-12 w-full pl-4 py-3 bg-[#F8F9F8] border border-[#E5E7EB] rounded-xl text-xs font-medium uppercase tracking-wide placeholder:text-[#9CA3AF] focus:bg-white focus:border-[#0F1F1A] focus:ring-2 focus:ring-[#B8FF9F]/30 outline-none transition-all shadow-sm hover:shadow-md',
                errors.cardHolder && 'border-red-500 focus:border-red-500 focus:ring-red-500/30',
              )}
            />
            <User
              className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#9CA3AF] group-focus-within:text-[#0F1F1A] transition-colors"
            />
            {errors.cardHolder && (
              <p className="text-[10px] text-red-500 mt-1">
                {errors.cardHolder}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Pay button */}
      <button
        type="button"
        onClick={onSubmit}
        disabled={!isFormValid || isLoading}
        className={cn(
          'h-12 w-full rounded-full bg-[#0F1F1A] text-white text-xs font-semibold flex items-center justify-center gap-2.5 shadow-[0_8px_20px_rgba(15,31,26,0.25)] hover:bg-black hover:shadow-[0_12px_28px_rgba(15,31,26,0.3)] hover:-translate-y-1 active:translate-y-0 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200',
        )
      }
      >
        {isLoading ? (
          <>
            <span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
            Procesando...
          </>
        ) : (
          <>
            <Lock className="w-4 h-4" />
            Pagar con Wompi
          </>
        )}
      </button>

      {/* Trust section */}
      <div className="mt-6 flex flex-col items-center gap-3">
        <div className="flex items-center justify-center gap-1.5 text-xs text-[#6B7280]">
          <Lock className="w-3 h-3 shrink-0" />
          <span>Pago seguro encriptado • 30 días devoluciones • Soporte WARA</span>
          <button
            type="button"
            onClick={handleEasterEggClick}
            className="p-1 text-[#9CA3AF] hover:text-[#0F1F1A] transition-colors"
            aria-label="Info de pago"
          >
            <Info className="w-4 h-4" />
          </button>
        </div>
        <div className="flex items-center gap-2">
          <span className="h-6 px-3 rounded-full bg-white border border-[#E5E7EB] shadow-sm text-[10px] font-semibold">
            VISA
          </span>
          <span className="h-6 px-3 rounded-full bg-white border border-[#E5E7EB] shadow-sm text-[10px] font-semibold">
            MASTERCARD
          </span>
          <span className="h-6 px-3 rounded-full bg-white border border-[#E5E7EB] shadow-sm text-[10px] font-semibold">
            PSE
          </span>
          <span className="h-6 px-3 rounded-full bg-white border border-[#E5E7EB] shadow-sm text-[10px] font-semibold">
            NEQUI
          </span>
        </div>
      </div>
    </div>
  );
}

export default CardForm;
