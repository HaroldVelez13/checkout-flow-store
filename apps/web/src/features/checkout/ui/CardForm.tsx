/**
 * CardForm - formulario de tarjeta profesional (Stripe / Apple / Linear style).
 * Número con detección de marca, exp MM/YY, CVV 3 dígitos, titular.
 * Validación Luhn + regex. Loading: botón deshabilitado + spinner.
 * Layout: tarjeta izquierda, resumen derecha sticky (misma estructura que DeliveryForm).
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
import { Lock, Info, Calendar, User } from 'lucide-react';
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
      <div className="order-2 lg:order-1 bg-white rounded-xl border border-[#E5E7EB] shadow-[0_8px_30px_rgba(0,0,0,0.06)] p-6 sm:p-8">
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-base font-semibold text-[#0F1F1A] flex items-center gap-2">
            <Lock className="w-4 h-4" />
            Información de pago
            <span className="group relative ml-1">
              <Info
                className="w-3.5 h-3.5 text-[#6B7280] cursor-pointer"
                onClick={handlePayInfoClick}
              />
              <span
                className="absolute left-0 top-6 w-64 p-2 bg-[#0F1F1A] text-white text-[10px] rounded-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible z-10"
              >
                Pago seguro encriptado con Wompi. No guardamos tu tarjeta.
              </span>
            </span>
          </h2>
          <div className="flex gap-1">
            <span className="text-[10px] border border-[#E5E7EB] rounded-full px-2 py-0.5 bg-white text-[#0F1F1A] font-medium">
              VISA
            </span>
            <span className="text-[10px] border border-[#E5E7EB] rounded-full px-2 py-0.5 bg-white text-[#0F1F1A] font-medium">
              MC
            </span>
          </div>
        </div>
        <p className="text-xs text-[#6B7280] mb-6">
          Pago 100% seguro • Encriptado SSL • No guardamos tu tarjeta
        </p>

        <form onSubmit={handleSubmit} noValidate>
          {/* Número de tarjeta */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-[#0F1F1A] block mb-1 tracking-wide">
              Número de tarjeta
            </label>
            <div className="relative mt-1.5">
              <input
                type="text"
                inputMode="numeric"
                autoComplete="cc-number"
                value={cardNumber}
                onChange={(e) => handleCardNumberChange(e.target.value)}
                placeholder="4242 4242 4242 4242"
                maxLength={19}
                className={cn(
                  'h-12 w-full pl-4 pr-24 bg-[#F8F9F8] border border-transparent rounded-xl text-xs placeholder:text-[#9CA3AF] focus:bg-white focus:border-[#0F1F1A] focus:ring-1 focus:ring-[#0F1F1A] outline-none transition-all',
                  errors.cardNumber && 'border-red-500 focus:border-red-500',
                )}
              />
              <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-2">
                {isCardValid && cardType !== 'unknown' && (
                  <span className="text-green-600 text-[10px]">
                    ✓
                  </span>
                )}
                <span
                  className="bg-white border border-[#E5E7EB] rounded-full px-2.5 py-1 text-[10px] font-medium text-[#0F1F1A]"
                >
                  {cardType !== 'unknown' ? brandLabel.toUpperCase() : 'VISA'}
                </span>
              </div>
              {errors.cardNumber && (
                <p className="text-xs text-red-500 mt-1">
                  {errors.cardNumber}
                </p>
              )}
            </div>
          </div>

          {/* Expiración y CVV en grid 2 cols */}
          <div className="grid grid-cols-2 gap-4">
            {/* Expiración */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-[#0F1F1A] block mb-1 tracking-wide">
                Expiración
              </label>
              <div className="relative mt-1.5">
                <Calendar
                  className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#9CA3AF]"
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
                    'h-12 w-full pl-10 bg-[#F8F9F8] border border-transparent rounded-xl text-xs placeholder:text-[#9CA3AF] focus:bg-white focus:border-[#0F1F1A] focus:ring-1 focus:ring-[#0F1F1A] outline-none transition-all',
                    errors.expiry && 'border-red-500',
                  )}
                />
                {errors.expiry && (
                  <p className="text-xs text-red-500 mt-1">
                    {errors.expiry}
                  </p>
                )}
              </div>
            </div>

            {/* CVV */}
            <div className="space-y-2">
              <label className="flex items-center gap-1 text-xs font-semibold text-[#0F1F1A] tracking-wide">
                CVV
                <div className="group relative">
                  <Info
                    className="w-3 h-3 cursor-help text-[#6B7280]"
                  />
                  <span
                    className="absolute left-0 top-5 w-40 p-2 bg-[#0F1F1A] text-white text-[10px] rounded-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-10"
                  >
                    3 dígitos al reverso de tu tarjeta
                  </span>
                </div>
              </label>
              <div className="relative mt-1.5">
                <Lock
                  className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#9CA3AF]"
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
                    'h-12 w-full pl-10 bg-[#F8F9F8] border border-transparent rounded-xl text-xs placeholder:text-[#9CA3AF] focus:bg-white focus:border-[#0F1F1A] focus:ring-1 focus:ring-[#0F1F1A] outline-none transition-all',
                    errors.cvc && 'border-red-500',
                  )}
                />
                {errors.cvc && (
                  <p className="text-xs text-red-500 mt-1">
                    {errors.cvc}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Titular */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-[#0F1F1A] block mb-1 tracking-wide">
              Titular de la tarjeta
            </label>
            <div className="relative mt-1.5">
              <User
                className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#9CA3AF]"
              />
              <input
                type="text"
                autoComplete="cc-name"
                value={cardHolder}
                onChange={(e) => handleHolderChange(e.target.value)}
                placeholder="JUAN PÉREZ"
                className={cn(
                  'h-12 w-full pl-10 bg-[#F8F9F8] border border-transparent rounded-xl text-xs placeholder:text-[#9CA3AF] focus:bg-white focus:border-[#0F1F1A] focus:ring-1 focus:ring-[#0F1F1A] outline-none transition-all uppercase',
                  errors.cardHolder && 'border-red-500',
                )}
              />
              {errors.cardHolder && (
                <p className="text-xs text-red-500 mt-1">
                  {errors.cardHolder}
                </p>
              )}
            </div>
          </div>

          {/* Botón CTA */}
          <button
            type="submit"
            className="mt-8 w-full h-12 rounded-full bg-[#0F1F1A] text-white text-xs font-medium flex items-center justify-center gap-2 shadow-[0_4px_12px_rgba(15,31,26,0.2)] hover:bg-black hover:shadow-[0_6px_16px_rgba(15,31,26,0.25)] transition-all disabled:opacity-50 disabled:cursor-not-allowed"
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
              <span>Pago seguro encriptado • 30 días devoluciones</span>
            </div>
            <div className="flex gap-2">
              <span className="px-3 py-1 bg-white border border-[#E5E7EB] rounded-full text-[10px] font-medium text-[#0F1F1A]">
                VISA
              </span>
              <span className="px-3 py-1 bg-white border border-[#E5E7EB] rounded-full text-[10px] font-medium text-[#0F1F1A]">
                MASTERCARD
              </span>
              <span className="px-3 py-1 bg-white border border-[#E5E7EB] rounded-full text-[10px] font-medium text-[#0F1F1A]">
                PSE
              </span>
              <span className="px-3 py-1 bg-white border border-[#E5E7EB] rounded-full text-[10px] font-medium text-[#0F1F1A]">
                NEQUI
              </span>
            </div>
          </div>
        </form>
      </div>

      {/* Derecha: resumen sticky */}
      <div className="order-1 lg:order-2 lg:sticky lg:top-24 h-fit bg-[#F8F9F8] rounded-xl border border-[#E5E7EB] p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-base font-semibold text-[#0F1F1A] flex items-center gap-2">
            <Lock className="w-4 h-4" />
            Resumen
          </h3>
          <span className="text-xs bg-white border border-[#E5E7EB] rounded-full px-2.5 py-1 text-[#0F1F1A] font-medium">
            {cartItems.length} productos
          </span>
        </div>
        <p className="text-xs text-[#6B7280] mb-6">
          Revisa antes de pagar
        </p>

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
          <span>
            Pago seguro encriptado • 30 días devoluciones
          </span>
        </div>
      </div>
    </div>
  );
}

export default CardForm;
