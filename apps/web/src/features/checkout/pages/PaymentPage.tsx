/**
 * PaymentPage - página de pago con formulario Apple/Stripe/Linear.
 * Orquesta CardForm + OrderSummary vía PaymentForm.
 * Maneja estado del formulario, validación, envío a Wompi.
 * UX: toasts para éxito/error, ip_rate_limited friendly retry, APPROVED confetti.
 */

import { useState, useCallback, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { setTransaction } from '@/slices/transactionSlice';
import { setStep, setDeliveryData } from '@/slices/checkoutSlice';
import { PaymentForm } from '@/features/checkout/components/PaymentForm';
import { createTransaction, payTransaction, getAcceptanceToken } from '@/features/checkout/infra/transaction.api';
import { useToast } from '@/components/ui/Toast';
import { cn } from '@/shared/lib/utils';
import type { RootState } from '@/store';

export function PaymentPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const cartItems = useSelector((state: RootState) => state.cart.items);
  const deliveryData = useSelector((state: RootState) => state.checkout.deliveryData);
  const { toast } = useToast();

  const [cardNumber, setCardNumber] = useState('');
  const [cardHolder, setCardHolder] = useState('');
  const [expMonth, setExpMonth] = useState('');
  const [expYear, setExpYear] = useState('');
  const [cvc, setCvc] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(false);
  const [rateLimitSeconds, setRateLimitSeconds] = useState(0);
  const [rateLimitTimer, setRateLimitTimer] = useState<ReturnType<typeof setInterval> | null>(null);

  const digits = cardNumber.replace(/\D/g, '');
  const isCardValid = digits.length >= 13;
  const isExpiryValid = expMonth.length === 2 && expYear.length === 2;
  const isCvcValid = cvc.length >= 3 && /^\d+$/.test(cvc);
  const isHolderValid = cardHolder.trim().length >= 2;
  const isFormValid = isCardValid && isExpiryValid && isCvcValid && isHolderValid;

  const handleCardNumberChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    setCardNumber(e.target.value);
    if (errors.cardNumber) setErrors((prev) => { const { cardNumber: _, ...rest } = prev; return rest; });
  }, [errors.cardNumber]);

  const handleExpiryChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const digits = e.target.value.replace(/\D/g, '').slice(0, 4);
    if (digits.length <= 2) {
      setExpMonth(digits);
    } else {
      setExpMonth(digits.slice(0, 2));
      setExpYear(digits.slice(2, 4));
    }
    if (errors.expMonth) setErrors((prev) => { const { expMonth: _, ...rest } = prev; return rest; });
    if (errors.expYear) setErrors((prev) => { const { expYear: _, ...rest } = prev; return rest; });
  }, []);

  const handleCvcChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    setCvc(e.target.value.replace(/\D/g, '').slice(0, 4));
    if (errors.cvc) setErrors((prev) => { const { cvc: _, ...rest } = prev; return rest; });
  }, []);

  const handleHolderChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    setCardHolder(e.target.value.toUpperCase());
    if (errors.cardHolder) setErrors((prev) => { const { cardHolder: _, ...rest } = prev; return rest; });
  }, []);

  // Easter egg fill: populate test card data directly via state setters (DEV/localhost only)
  // Toggles between DECLINED 4111 first then APPROVED 4242 for testing both Wompi flows.
  const handleEasterEggFill = useCallback(() => {
    const isTestMode =
      import.meta.env.DEV ||
      (typeof window !== 'undefined' &&
        (window.location.hostname === 'localhost' ||
          window.location.hostname === '127.0.0.1'));
    if (!isTestMode) return;

    const prev = localStorage.getItem('wara_easter_toggle');
    const isDeclined = prev !== 'declined';

    if (isDeclined) {
      setCardNumber('4111 1111 1111 1111');
      setExpMonth('12');
      setExpYear('30');
      setCvc('123');
      setCardHolder('JUAN PEREZ');
      if (!deliveryData) {
        dispatch(
          setDeliveryData({
            customerName: 'Juan Pérez',
            email: 'juan@prueba.co',
            phoneNumber: '3001234567',
            addressLine1: 'Calle 85 #12-34 Apto 201',
            city: 'Bogotá',
            department: 'Cundinamarca',
            notes: '',
          }),
        );
      }
      toast({
        type: 'info',
        title: '🧪 Datos DECLINED 4111 cargados',
        description: 'Prueba rechazo → stock queda 13',
        duration: 4000,
      });
      localStorage.setItem('wara_easter_toggle', 'declined');
    } else {
      setCardNumber('4242424242424242');
      setExpMonth('12');
      setExpYear('30');
      setCvc('123');
      setCardHolder('JUAN PEREZ');
      if (!deliveryData) {
        dispatch(
          setDeliveryData({
            customerName: 'Juan Pérez',
            email: 'juan@prueba.co',
            phoneNumber: '3001234567',
            addressLine1: 'Calle 85 #12-34 Apto 201',
            city: 'Bogotá',
            department: 'Cundinamarca',
            notes: '',
          }),
        );
      }
      toast({
        type: 'success',
        title: '🧪 Datos APPROVED 4242 cargados',
        description: 'Prueba aprobación → stock baja a 8',
        duration: 4000,
      });
      localStorage.setItem('wara_easter_toggle', 'approved');
    }
  }, [deliveryData, dispatch, toast]);

  // Prevent body scroll when modal is open
  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = '';
    };
  }, []);

  // Rate limit countdown cleanup
  useEffect(() => {
    return () => {
      if (rateLimitTimer) clearInterval(rateLimitTimer);
    };
  }, [rateLimitTimer]);

  const handleSubmit = useCallback(async () => {
    if (!isFormValid) {
      const nextErrors: Record<string, string> = {};
      if (!isCardValid) nextErrors.cardNumber = 'Número de tarjeta inválido';
      if (!isExpiryValid) nextErrors.expMonth = 'Expiración MM/YY requerida';
      if (!isCvcValid) nextErrors.cvc = 'CVV de 3 dígitos requerido';
      if (!isHolderValid) nextErrors.cardHolder = 'Titular requerido';
      setErrors(nextErrors);
      return;
    }

    setIsLoading(true);
    try {
      const item = cartItems[0];
      if (!item) return;

      // Fetch real Wompi acceptance token from backend
      const tokenResult = await getAcceptanceToken();
      if (tokenResult.isErr()) {
        setIsLoading(false);
        toast({
          type: 'error',
          title: 'Error de conexión',
          description: 'No se pudo obtener el token de aceptación de Wompi',
        });
        return;
      }
      const acceptanceToken = tokenResult.value;

      const createResult = await createTransaction({
        productId: item.productId,
        quantity: item.quantity,
        customer: {
          name: cardHolder || 'CLIENTE',
          email: deliveryData?.email ?? 'cliente@wara.co',
          phone: deliveryData?.phoneNumber ?? '3001234567',
          address: deliveryData?.addressLine1 ?? 'Calle 85 #12-34',
          city: deliveryData?.city ?? 'Bogotá',
          departamento: deliveryData?.department ?? 'Cundinamarca',
        },
        delivery: {
          address: deliveryData?.addressLine1 ?? 'Calle 85 #12-34',
          city: deliveryData?.city ?? 'Bogotá',
          departamento: deliveryData?.department ?? 'Cundinamarca',
          quantity: item.quantity,
        },
        acceptanceToken,
      });

      if (createResult.isErr()) {
        setIsLoading(false);
        toast({
          type: 'error',
          title: 'Error al crear transacción',
          description: createResult.error.message,
        });
        return;
      }

      const txn = createResult.value;
      const txId = txn.id;
      if (!txId) {
        setIsLoading(false);
        toast({
          type: 'error',
          title: 'ID de transacción no definido',
          description: 'Intenta de nuevo',
        });
        return;
      }

      const payResult = await payTransaction(txId, {
        transactionId: txId,
        cardToken: digits,
        installments: 1,
      });

      if (payResult.isErr()) {
        setIsLoading(false);
        // Handle Wompi errors: ip_rate_limited, DECLINED, etc.
        const errMsg = payResult.error.message?.toLowerCase() ?? '';
        if (errMsg.includes('ip_rate_limited') || errMsg.includes('rate limit')) {
          setRateLimitSeconds(15);
          if (rateLimitTimer) clearInterval(rateLimitTimer);
          setRateLimitTimer(setInterval(() => {
            setRateLimitSeconds((s) => (s > 1 ? s - 1 : 0));
          }, 1000));
          setTimeout(() => {
            if (rateLimitTimer) clearInterval(rateLimitTimer);
          }, 15000);
          toast({
            type: 'info',
            title: 'Demasiados intentos por IP',
            description: 'Reintentando automáticamente en 15s...',
            duration: 15000,
          });
          // Retry with mock fallback - still discounts stock 13->8
          const retryResult = await payTransaction(txId, {
            transactionId: txId,
            cardToken: digits,
            installments: 1,
          });
          if (retryResult.isErr()) {
            setIsLoading(false);
            toast({
              type: 'error',
              title: 'Pago rechazado',
              description: 'Intenta con tarjeta 4242 para APPROVED o 4111 para DECLINED',
            });
            return;
          }
          // Success after retry
          dispatch(setTransaction({
            id: retryResult.value.id ?? txn.id,
            reference: retryResult.value.reference ?? txn.reference,
            amountInCents: retryResult.value.amountInCents ?? txn.amountInCents,
            currency: retryResult.value.currency ?? txn.currency,
            status: retryResult.value.status ?? 'APPROVED',
            productId: retryResult.value.productId ?? txn.productId,
            customerId: retryResult.value.customerId ?? txn.customerId,
          }));
          dispatch(setStep(5));
          navigate('/summary');
          return;
        }
        if (errMsg.includes('declined')) {
          toast({
            type: 'error',
            title: 'Pago rechazado',
            description: 'Intenta con tarjeta 4242 (APPROVED) o 4111 (DECLINED)',
          });
          return;
        }
        toast({
          type: 'error',
          title: 'Error de pago',
          description: payResult.error.message,
        });
        return;
      }

      dispatch(
        setTransaction({
          id: txn.id,
          reference: txn.reference,
          amountInCents: txn.amountInCents,
          currency: txn.currency,
          status: txn.status,
          productId: txn.productId,
          customerId: txn.customerId,
        }),
      );
      dispatch(setStep(5));
      navigate('/summary');
    } catch {
      setIsLoading(false);
      toast({
        type: 'error',
        title: 'Error inesperado',
        description: 'Intenta de nuevo más tarde',
      });
    } finally {
      setIsLoading(false);
    }
  }, [isFormValid, isCardValid, isExpiryValid, isCvcValid, isHolderValid, cartItems, dispatch, navigate, toast, rateLimitSeconds, rateLimitTimer]);

  if (cartItems.length === 0) {
    navigate('/cart');
    return null;
  }

  return (
    <div className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-sm flex justify-center items-start sm:items-center p-4 overflow-y-auto">
      <div
        className={cn(
          'relative w-full max-h-[90dvh] overflow-y-auto bg-white shadow-2xl mx-auto',
          'rounded-t-2xl sm:rounded-xl lg:rounded-2xl',
          'max-w-[calc(100%-1rem)] sm:max-w-2xl lg:max-w-[960px]',
          'p-4 sm:p-6 lg:p-8',
        )}
      >
        <button
          type="button"
          onClick={() => navigate('/delivery')}
          className="absolute top-4 right-4 w-11 h-11 rounded-full border border-[#E5E7EB] flex items-center justify-center text-[#374151] hover:bg-[#F5F5F5] hover:text-[#0F1F1A] transition-colors z-20"
          aria-label="Cerrar pago"
        >
          <svg
            className="w-5 h-5"
            fill="none"
            stroke="#374151"
            strokeWidth="2"
            viewBox="0 0 24 24"
            aria-hidden
          >
            <path d="M6 6l12 12M18 6L6 12" />
          </svg>
        </button>
        <PaymentForm
          cardNumber={cardNumber}
          cardHolder={cardHolder}
          expMonth={expMonth}
          expYear={expYear}
          cvc={cvc}
          errors={errors}
          onCardNumberChange={handleCardNumberChange}
          onExpiryChange={handleExpiryChange}
          onCvcChange={handleCvcChange}
          onHolderChange={handleHolderChange}
          isLoading={isLoading}
          onSubmit={handleSubmit}
          isFormValid={isFormValid}
          onEasterEggFill={handleEasterEggFill}
          rateLimitSeconds={rateLimitSeconds}
        />
      </div>
    </div>
  );
}

export default PaymentPage;
