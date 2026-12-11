/**
 * CardForm - formulario de tarjeta MD3 Wompi.
 * Número con espacios cada 4 dígitos, exp MM/YY, CVV 3 dígitos, titular.
 * Detecta tipo con getCardType (regex centralizado). Validación Luhn + regex.
 * Loading profesional: botón deshabilitado + spinner + "Procesando con Wompi...".
 */

import { useState } from 'react';
import { getCardType, onlyDigits, formatCardInput } from '@/shared/constants/card.js';
import { isCardNumberValid, isExpiryValid, isCvcValid, isHolderValid } from '@/features/checkout/domain/card-validation.js';
import { Icon } from '@/shared/ui/Icon.js';
import { Button } from '@/shared/ui/Button.js';
import { cn } from '@/shared/lib/utils.js';

interface CardFormProps {
  onSubmit: (data: {
    cardNumber: string;
    cardHolder: string;
    expMonth: string;
    expYear: string;
    cvc: string;
  }) => void;
  isLoading?: boolean;
}

export function CardForm({ onSubmit, isLoading = false }: CardFormProps) {
  const [cardNumber, setCardNumber] = useState('');
  const [cardHolder, setCardHolder] = useState('');
  const [expMonth, setExpMonth] = useState('');
  const [expYear, setExpYear] = useState('');
  const [cvc, setCvc] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const cardType = getCardType(cardNumber);

  const handleCardNumberChange = (value: string) => {
    const digits = onlyDigits(value);
    setCardNumber(formatCardInput(digits));
    setErrors((prev) => {
      const { cardNumber: _, ...rest } = prev;
      return rest;
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: Record<string, string> = {};

    if (!isCardNumberValid(cardNumber)) {
      nextErrors.cardNumber = 'Tarjeta inválida';
    }
    if (!isExpiryValid(expMonth, expYear)) {
      nextErrors.expMonth = 'Expiración inválida';
    }
    if (!isCvcValid(cvc)) {
      nextErrors.cvc = 'CVV inválido';
    }
    if (!isHolderValid(cardHolder)) {
      nextErrors.cardHolder = 'Titular requerido';
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    onSubmit({
      cardNumber: onlyDigits(cardNumber),
      cardHolder,
      expMonth,
      expYear,
      cvc,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      <div className="space-y-2">
        <label className="block text-sm font-medium text-[#0F1F1A]">Número de tarjeta</label>
        <div className="relative">
          <input
            type="text"
            inputMode="numeric"
            autoComplete="cc-number"
            value={cardNumber}
            onChange={(e) => handleCardNumberChange(e.target.value)}
            placeholder="1234 5678 9012 3456"
            maxLength={19}
            className={cn(
              'h-12 w-full rounded border border-[#E5E7EB] pl-3 pr-10 text-sm focus:outline-none focus:ring-2 focus:ring-[#0F1F1A]',
              errors.cardNumber && 'border-red-500 focus:ring-red-500',
            )}
          />
          {cardType !== 'unknown' && (
            <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1 px-2 py-1.5 rounded-lg bg-[#F5F5F5] border border-[#E5E7EB]">
              <Icon name="credit_card" size={14} className="text-[#0F1F1A]" />
              <span className="text-[10px] font-medium text-[#0F1F1A] uppercase">
                {cardType === 'visa' ? 'Visa' : 'Mastercard'}
              </span>
            </div>
          )}
          {errors.cardNumber && (
            <p className="absolute right-3 bottom-1 text-[10px] text-red-600">
              {errors.cardNumber}
            </p>
          )}
        </div>
        {errors.cardNumber && (
          <p className="text-[11px] text-red-600 mt-1">{errors.cardNumber}</p>
        )}
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <label className="block text-sm font-medium text-[#0F1F1A]">Expiración</label>
          <div className="flex gap-2">
            <input
              type="text"
              inputMode="numeric"
              autoComplete="cc-exp"
              value={expMonth}
              onChange={(e) =>
                setExpMonth(e.target.value.replace(/\D/g, '').slice(0, 2))
              }
              placeholder="MM"
              maxLength={2}
              className={cn(
                'h-12 w-full rounded border border-[#E5E7EB] px-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#0F1F1A]',
                errors.expMonth && 'border-red-500 focus:ring-red-500',
              )}
            />
            <input
              type="text"
              inputMode="numeric"
              autoComplete="cc-exp"
              value={expYear}
              onChange={(e) =>
                setExpYear(e.target.value.replace(/\D/g, '').slice(0, 2))
              }
              placeholder="YY"
              maxLength={2}
              className={cn(
                'h-12 w-full rounded border border-[#E5E7EB] px-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#0F1F1A]',
                errors.expMonth && 'border-red-500 focus:ring-red-500',
              )}
            />
          </div>
          {errors.expMonth && (
            <p className="text-[11px] text-red-600">{errors.expMonth}</p>
          )}
        </div>

        <div className="space-y-2">
          <label className="block text-sm font-medium text-[#0F1F1A]">CVV</label>
          <input
            type="text"
            inputMode="numeric"
            autoComplete="cc-csc"
            value={cvc}
            onChange={(e) => setCvc(e.target.value.replace(/\D/g, '').slice(0, 3))}
            placeholder="123"
            maxLength={3}
            className={cn(
              'h-12 w-full rounded border border-[#E5E7EB] px-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#0F1F1A]',
              errors.cvc && 'border-red-500 focus:ring-red-500',
            )}
          />
          {errors.cvc && (
            <p className="text-[11px] text-red-600">{errors.cvc}</p>
          )}
        </div>
      </div>

      <div className="space-y-2">
        <label className="block text-sm font-medium text-[#0F1F1A]">Titular de la tarjeta</label>
        <input
          type="text"
          autoComplete="cc-name"
          value={cardHolder}
          onChange={(e) => setCardHolder(e.target.value.toUpperCase())}
          placeholder="JUAN PÉREZ"
          className={cn(
            'h-12 w-full rounded border border-[#E5E7EB] px-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#0F1F1A]',
            errors.cardHolder && 'border-red-500 focus:ring-red-500',
          )}
        />
        {errors.cardHolder && (
          <p className="text-[11px] text-red-600">{errors.cardHolder}</p>
        )}
      </div>

      <div className="pt-4">
        <Button
          type="submit"
          variant="filled"
          disabled={isLoading}
          className="w-full h-12 bg-[#0F1F1A] text-white font-medium hover:bg-black disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isLoading ? (
            <span className="flex items-center gap-2">
              <span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
              Procesando con Wompi...
            </span>
          ) : (
            'Pagar con Wompi'
          )}
        </Button>
      </div>
    </form>
  );
}

export default CardForm;
