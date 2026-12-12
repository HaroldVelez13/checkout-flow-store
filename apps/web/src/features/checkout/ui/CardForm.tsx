/**
 * CardForm - formulario de tarjeta profesional (Stripe / Apple / Linear style).
 * Número con detección de marca, exp MM/YY, CVV 3 dígitos, titular.
 * Validación Luhn + regex. Loading: botón deshabilitado + spinner.
 * Preview de tarjeta a la derecha del número. Layout: tarjeta izquierda, resumen derecha sticky.
 * Easter egg: 4 clics rápidos en el icono Info (solo DEV/localhost) llena tarjeta de prueba.
 */

import { useState, useRef } from 'react';
import { useSelector } from 'react-redux';
import {
  getCardType,
  onlyDigits,
  formatCardInput,
} from '@/shared/constants/card';
import { luhnValidate } from '@/features/checkout/domain/Luhn';
import { Lock, Info, Calendar, User, CreditCard } from 'lucide-react';
import { cn } from '@/shared/lib/utils';
import { selectCartItems } from '@/features/cart/cartSlice';
import { formatPrice } from '@/shared/lib/format-price';

const TEST_CARD = {
  cardNumber: '4242 4242 4242 4242',
  expiry: '12/30',
  cvv: '123',
  holder: 'JUAN PEREZ',
} as const;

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
  const [expValue, setExpValue] = useState('');
  const [cvc, setCvc] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [processing, setProcessing] = useState(false);

  const clickRef = useRef({ count: 0, timer: null as ReturnType<typeof setTimeout> | null });
  const isTestMode =
    import.meta.env.DEV ||
    (typeof window !== 'undefined' &&
      (window.location.hostname === 'localhost' ||
        window.location.hostname === '127.0.0.1'));

  const handlePayInfoClick = () => {
    if (!isTestMode) return;
    clickRef.current.count += 1;
    if (clickRef.current.timer) clearTimeout(clickRef.current.timer);
    clickRef.current.timer = setTimeout(() => {
      clickRef.current.count = 0;
    }, 2000);
    if (clickRef.current.count >= 4) {
      clickRef.current.count = 0;
      if (clickRef.current.timer) clearTimeout(clickRef.current.timer);
      setCardNumber(TEST_CARD.cardNumber);
      setExpValue(TEST_CARD.expiry);
      setCvc(TEST_CARD.cvv);
      setCardHolder(TEST_CARD.holder);
    }
  };

  const cartItems = useSelector(selectCartItems);

  const subtotalCents = cartItems.reduce(
    (sum, item) => sum + (item.priceCents || 0) * item.quantity,
    0,
  );
  const feeCents = Math.round(subtotalCents * 0.015);
  const totalCents = subtotalCents + feeCents;

  const cardType = getCardType(cardNumber);
  const isCardValid = luhnValidate(cardNumber);
  const cardNumberFormatted = formatCardInput(cardNumber);

  const isFormValid =
    cardType !== 'unknown' &&
    isCardValid &&
    expValue.length === 5 &&
    cvc.length >= 3 &&
    cardHolder.trim().length >= 2;

  const brandLabel =
    cardType === 'visa'
      ? 'Visa'
      : cardType === 'mastercard'
        ? 'Mastercard'
        : '';

  const handleCardNumberChange = (value: string) => {
    const digits = onlyDigits(value);
    setCardNumber(formatCardInput(digits));
    setErrors((prev) => {
      const { cardNumber: _, ...rest } = prev;
      return rest;
    });
  };

  const handleExpiryChange = (value: string) => {
    const digits = value.replace(/\D/g, '').slice(0, 4);
    let formatted = '';
    if (digits.length > 0) formatted += digits.slice(0, 2);
    if (digits.length > 2) formatted += `/${digits.slice(2, 4)}`;
    setExpValue(formatted);
    setErrors((prev) => {
      const { expMonth: _, ...rest } = prev;
      return rest;
    });
  };

  const handleCvcChange = (value: string) => {
    setCvc(value.replace(/\D/g, '').slice(0, 3));
    setErrors((prev) => {
      const { cvc: _, ...rest } = prev;
      return rest;
    });
  };

  const handleHolderChange = (value: string) => {
    setCardHolder(value.toUpperCase());
    setErrors((prev) => {
      const { cardHolder: _, ...rest } = prev;
      return rest;
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: Record<string, string> = {};

    if (cardType === 'unknown' || !luhnValidate(cardNumber)) {
      nextErrors.cardNumber = 'Número de tarjeta inválido';
    }
    if (expValue.length !== 5) {
      nextErrors.expiry = 'Expiración MM/YY requerida';
    }
    if (cvc.length < 3) {
      nextErrors.cvc = 'CVV de 3 dígitos requerido';
    }
    if (cardHolder.trim().length < 2) {
      nextErrors.cardHolder = 'Titular requerido';
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setProcessing(true);
    onSubmit({
      cardNumber: onlyDigits(cardNumber),
      cardHolder,
      expMonth: expValue.split('/')[0],
      expYear: expValue.split('/')[1],
      cvc,
    });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-10 grid grid-cols-1 lg:grid-cols-[1fr_380px] gap-6 lg:gap-12">
      {/* Izquierda: formulario */}
      <div className="order-2 lg:order-1 bg-white rounded-2xl border border-[#E5E7EB] shadow-[0_12px_40px_rgba(0,0,0,0.08)] p-7 sm:p-8">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-base font-semibold text-[#0F1F1A] flex items-center gap-2">
            <Lock className="w-4 h-4" />
            Información de pago
            <span className="group relative ml-1">
              <Info
                className="w-3.5 h-3.5 text-[#9CA3AF] cursor-pointer"
                onClick={handlePayInfoClick}
              />
              <span
                className="absolute left-0 top-6 w-64 p-2.5 bg-[#0F1F1A] text-white text-[10px] leading-[1.4] rounded-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible z-20 shadow-lg"
              >
                Pago seguro encriptado con Wompi. No guardamos tu tarjeta.
              </span>
            </span>
          </h2>
          <div className="flex items-center gap-1.5">
            <span className="h-6 px-2.5 rounded-full bg-[#1434CB] text-white text-[10px] font-bold flex items-center">
              VISA
            </span>
            <span className="h-6 px-2.5 rounded-full bg-[#EB001B] text-white text-[10px] font-bold flex items-center">
              MC
            </span>
          </div>
        </div>
        <p className="text-xs text-[#6B7280] mb-6 flex items-center gap-1.5">
          <Lock className="w-3 h-3 shrink-0" />
          <span>Pago 100% seguro • Encriptado SSL • No guardamos tu tarjeta</span>
        </p>

        {/* Card preview */}
        <div className="mb-6 rounded-2xl bg-gradient-to-br from-[#0F1F1A] to-[#2A3F36] p-5 text-white shadow-[0_8px_20px_rgba(15,31,26,0.3)]">
          <div className="flex justify-between items-start mb-7">
            <div className="w-9 h-7 rounded-xl bg-gradient-to-br from-[#FFD700] to-[#FFA500] shadow-inner" />
            <span className="text-xs font-bold tracking-[0.2em]">
              {cardType !== 'unknown' ? brandLabel.toUpperCase() : 'VISA'}
            </span>
          </div>
          <div className="font-mono text-xs tracking-[0.18em] mb-5">
            {cardNumberFormatted || '•••• •••• •••• ••••'}
          </div>
          <div className="flex justify-between text-[10px] uppercase tracking-widest opacity-80">
            <span className="truncate">
              {cardHolder || 'JUAN PEREZ'}
            </span>
            <span>{expValue || 'MM/YY'}</span>
          </div>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          {/* Número de tarjeta */}
          <div className="space-y-2 mb-4">
            <label className="text-xs font-semibold tracking-wide text-[#0F1F1A] block mb-1.5">
              Número de tarjeta
            </label>
            <div className="relative group">
              <CreditCard
                className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#9CA3AF] group-focus-within:text-[#0F1F1A] transition-colors"
              />
              <input
                type="text"
                inputMode="numeric"
                autoComplete="cc-number"
                value={cardNumber}
                onChange={(e) => handleCardNumberChange(e.target.value)}
                placeholder="4242 4242 4242 4242"
                maxLength={19}
                className={cn(
                  'h-12 w-full pl-12 pr-28 bg-[#F8F9F8] border border-[#E5E7EB] rounded-xl text-xs font-medium tracking-wide placeholder:text-[#9CA3AF] focus:bg-white focus:border-[#0F1F1A] focus:ring-2 focus:ring-[#0F1F1A]/10 outline-none transition-all',
                  errors.cardNumber && 'border-red-500 focus:border-red-500',
                )}
              />
              <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-2">
                {isCardValid && cardType !== 'unknown' && (
                  <span className="w-6 h-6 rounded-full bg-[#22C55E] text-white text-[10px] flex items-center justify-center shadow-sm">
                    ✓
                  </span>
                )}
                <span
                  className="h-7 px-3 rounded-full bg-white border border-[#E5E7EB] shadow-sm text-[10px] font-bold tracking-wide flex items-center"
                >
                  {cardType !== 'unknown' ? brandLabel.toUpperCase() : 'VISA'}
                </span>
              </div>
              {errors.cardNumber && (
                <p className="text-xs text-red-500 mt-1.5">
                  {errors.cardNumber}
                </p>
              )}
            </div>
          </div>

          {/* Expiración y CVV en grid 2 cols */}
          <div className="grid grid-cols-2 gap-4 mb-4">
            {/* Expiración */}
            <div className="space-y-2">
              <label className="text-xs font-semibold tracking-wide text-[#0F1F1A] block mb-1.5">
                Expiración
              </label>
              <div className="relative group">
                <Calendar
                  className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#9CA3AF] group-focus-within:text-[#0F1F1A]"
                />
                <input
                  type="text"
                  inputMode="numeric"
                  autoComplete="cc-exp"
                  value={expValue}
                  onChange={(e) => handleExpiryChange(e.target.value)}
                  placeholder="MM/YY"
                  maxLength={5}
                  className={cn(
                    'h-12 w-full pl-11 bg-[#F8F9F8] border border-[#E5E7EB] rounded-xl text-xs font-medium placeholder:text-[#9CA3AF] focus:bg-white focus:border-[#0F1F1A] focus:ring-2 focus:ring-[#0F1F1A]/10 outline-none transition-all',
                    errors.expiry && 'border-red-500',
                  )}
                />
                {errors.expiry && (
                  <p className="text-xs text-red-500 mt-1.5">
                    {errors.expiry}
                  </p>
                )}
              </div>
            </div>

            {/* CVV */}
            <div className="space-y-2">
              <label className="text-xs font-semibold tracking-wide text-[#0F1F1A] mb-1.5 flex items-center gap-1">
                CVV
                <div className="group relative">
                  <Info className="w-3 h-3 text-[#9CA3AF] cursor-help" />
                  <span
                    className="absolute right-0 top-5 w-44 p-2.5 bg-[#0F1F1A] text-white text-[10px] leading-[1.4] rounded-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible z-10 shadow-lg"
                  >
                    3 dígitos al reverso, 4 para Amex
                  </span>
                </div>
              </label>
              <div className="relative group">
                <Lock
                  className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#9CA3AF] group-focus-within:text-[#0F1F1A]"
                />
                <input
                  type="text"
                  inputMode="numeric"
                  autoComplete="cc-csc"
                  value={cvc}
                  onChange={(e) => handleCvcChange(e.target.value)}
                  placeholder="123"
                  maxLength={3}
                  className={cn(
                    'h-12 w-full pl-11 bg-[#F8F9F8] border border-[#E5E7EB] rounded-xl text-xs font-medium placeholder:text-[#9CA3AF] focus:bg-white focus:border-[#0F1F1A] focus:ring-2 focus:ring-[#0F1F1A]/10 outline-none transition-all',
                    errors.cvc && 'border-red-500',
                  )}
                />
                {errors.cvc && (
                  <p className="text-xs text-red-500 mt-1.5">
                    {errors.cvc}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Titular */}
          <div className="space-y-2 mb-6">
            <label className="text-xs font-semibold tracking-wide text-[#0F1F1A] block mb-1.5">
              Titular de la tarjeta
            </label>
            <div className="relative group">
              <User
                className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#9CA3AF] group-focus-within:text-[#0F1F1A]"
              />
              <input
                type="text"
                autoComplete="cc-name"
                value={cardHolder}
                onChange={(e) => handleHolderChange(e.target.value)}
                placeholder="JUAN PEREZ"
                className={cn(
                  'h-12 w-full pl-11 bg-[#F8F9F8] border border-[#E5E7EB] rounded-xl text-xs font-medium placeholder:text-[#9CA3AF] focus:bg-white focus:border-[#0F1F1A] focus:ring-2 focus:ring-[#0F1F1A]/10 outline-none transition-all uppercase tracking-wide',
                  errors.cardHolder && 'border-red-500',
                )}
              />
              {errors.cardHolder && (
                <p className="text-xs text-red-500 mt-1.5">
                  {errors.cardHolder}
                </p>
              )}
            </div>
          </div>

          {/* Botón CTA */}
          <button
            type="submit"
            className="mt-8 h-12 w-full rounded-full bg-[#0F1F1A] text-white text-xs font-semibold flex items-center justify-center gap-2.5 shadow-[0_8px_20px_rgba(15,31,26,0.25)] hover:bg-black hover:shadow-[0_12px_28px_rgba(15,31,26,0.3)] hover:-translate-y-1 active:translate-y-0 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
            disabled={!isFormValid || isLoading || processing}
          >
            {processing ? (
              <>
                <span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                Procesando...
              </>
            ) : (
              <>
                <Lock className="w-4 h-4" />
                Pagar con Wompi &nbsp;{formatPrice(totalCents)}
              </>
            )}
          </button>

          {/* Trust section */}
          <div className="mt-6 flex flex-col items-center gap-3">
            <div className="flex items-center gap-1 text-[10px] text-[#6B7280]">
              <Lock className="w-3 h-3 shrink-0" />
              <span>Pago seguro encriptado • 30 días devoluciones • Soporte WARA</span>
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
        </form>
      </div>

      {/* Derecha: resumen sticky */}
      <div className="order-1 lg:order-2 lg:sticky lg:top-24 h-fit bg-[#F8F9F8] rounded-2xl border border-[#E5E7EB] p-6 shadow-[0_2px_8px_rgba(0,0,0,0.04)]">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-base font-semibold text-[#0F1F1A] flex items-center gap-2">
            <Lock className="w-4 h-4" />
            Resumen
          </h3>
          <span className="text-xs bg-white border shadow-sm rounded-full px-3 py-1 font-medium text-[#0F1F1A]">
            {cartItems.length} productos
          </span>
        </div>
        <p className="text-xs text-[#6B7280] mb-6">Revisa antes de pagar</p>

        {cartItems.length > 0 ? (
          <div className="space-y-3 mb-6">
            {cartItems.map((item) => (
              <div key={item.productId} className="flex gap-3 items-start">
                <img
                  src={item.imageUrl || '/favicon/logo-w-bag-512.png'}
                  alt={item.name}
                  title={item.name}
                  className="w-14 h-14 rounded-xl object-cover object-center bg-white border border-[#E5E7EB]"
                />
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium text-[#0F1F1A] line-clamp-1 leading-tight">
                    {item.name}
                  </p>
                  <p className="text-[10px] text-[#6B7280] mt-0.5">
                    Qty {item.quantity}
                  </p>
                </div>
                <span className="text-xs font-medium text-[#0F1F1A] shrink-0">
                  {formatPrice(item.priceCents * item.quantity)}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-xs text-[#9CA3AF] mb-6">
            Agrega productos al carrito para ver el resumen.
          </p>
        )}

        <div className="mt-5 border-t border-[#E5E7EB] pt-4 space-y-2">
          <div className="flex justify-between text-[11px]">
            <span className="text-[#6B7280]">Subtotal</span>
            <span className="font-medium text-[#0F1F1A]">
              {formatPrice(subtotalCents)}
            </span>
          </div>
          <div className="flex justify-between items-center gap-1 text-[11px]">
            <span className="text-[#6B7280]">Tarifa Wompi (1.5%)</span>
            <span className="font-medium text-[#0F1F1A]">
              {formatPrice(feeCents)}
            </span>
          </div>
          <div className="flex justify-between items-baseline gap-1 mt-2 border-t-2 border-[#0F1F1A] pt-2">
            <span className="text-sm font-bold text-[#0F1F1A]">Total</span>
            <span className="text-base font-bold text-[#0F1F1A]">
              {formatPrice(totalCents)}
            </span>
          </div>
        </div>

        <div className="mt-4 flex items-center gap-1 text-[10px] text-[#6B7280]">
          <Lock className="w-3 h-3 shrink-0" />
          <span>Pago seguro encriptado • 30 días devoluciones</span>
        </div>
      </div>
    </div>
  );
}

export default CardForm;
