/**
 * CardDeliveryModal - lean orchestrator for the card delivery modal.
 * Composes CardForm, DeliveryForm, PayButton; data/validation via hooks.
 */

import { useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { Icon } from '@/shared/ui/Icon';
import { setScreen, setError, setPaymentForm } from '@/slices/uiSlice';
import { useCardForm } from '@/features/checkout/hooks/useCardForm';
import { useDeliveryForm } from '@/features/checkout/hooks/useDeliveryForm';
import { CardForm } from '@/features/checkout/components/CardForm';
import { DeliveryForm } from '@/features/checkout/components/DeliveryForm';
import { PayButton } from '@/features/checkout/components/PayButton';
import {
  isCardNumberValid,
  isExpiryValid,
  isCvcValid,
  isHolderValid,
  isCustomerNameValid,
  isAddressValid,
  isCityValid,
  isPhoneValid,
} from '@/features/checkout/domain/card-validation';

interface CardDeliveryModalProps {
  onClose: () => void;
  _productId: string;
  _quantity: number;
  _unitPriceCents: number;
  _currency: string;
  deliveryCity?: string;
}

export function CardDeliveryModal({
  onClose,
  _productId,
  _quantity,
  _unitPriceCents,
  _currency,
  deliveryCity = 'bogota',
}: CardDeliveryModalProps) {
  void _productId;
  void _quantity;
  void _unitPriceCents;
  void _currency;
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const {
    formData: cardFormData,
    errors: cardErrors,
    handleCardNumberChange,
    setField: setCardField,
    setAcceptTerms,
    clearErrors: clearCardErrors,
    setFieldError: setCardFieldError,
    isFormValid: cardFormValid,
  } = useCardForm(deliveryCity);

  const {
    formData: deliveryFormData,
    errors: deliveryErrors,
    setField: setDeliveryField,
    clearErrors: clearDeliveryErrors,
    setFieldError: setDeliveryFieldError,
  } = useDeliveryForm(deliveryCity);

  const formData = { ...cardFormData, ...deliveryFormData };
  const isFormValid = cardFormValid;

  const clearAllErrors = useCallback(() => {
    clearCardErrors();
    clearDeliveryErrors();
  }, [clearCardErrors, clearDeliveryErrors]);

  const handleSubmit = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();

      if (!formData.acceptTerms) {
        dispatch(setError('You must accept the terms'));
        return;
      }

      if (!isCardNumberValid(formData.cardNumber)) {
        setCardFieldError('cardNumber', 'Invalid card number (Luhn check failed)');
        return;
      }

      const newErrors: Record<string, string> = {};
      if (!isExpiryValid(formData.expMonth, formData.expYear)) {
        newErrors.expMonth = 'Enter valid expiry date';
      }
      if (!isCvcValid(formData.cvc)) {
        newErrors.cvc = 'Enter valid CVC';
      }
      if (!isHolderValid(formData.cardHolder)) {
        newErrors.cardHolder = 'Enter card holder name';
      }
      if (!isCustomerNameValid(formData.customerName)) {
        newErrors.customerName = 'Enter your full name';
      }
      if (!isAddressValid(formData.addressLine1)) {
        newErrors.addressLine1 = 'Enter address line 1';
      }
      if (!isCityValid(formData.city)) {
        newErrors.city = 'Enter city';
      }
      if (!isPhoneValid(formData.phoneNumber)) {
        newErrors.phoneNumber = 'Enter valid phone number';
      }

      if (Object.keys(newErrors).length > 0) {
        Object.entries(newErrors).forEach(([field, message]) => {
          if (
            field === 'cardNumber' ||
            field === 'cardHolder' ||
            field === 'expMonth' ||
            field === 'expYear' ||
            field === 'cvc'
          ) {
            setCardFieldError(field, message);
          } else {
            setDeliveryFieldError(field, message);
          }
        });
        return;
      }

      clearAllErrors();
      dispatch(setPaymentForm(formData));
      dispatch(setScreen('summary'));
      navigate('/summary');
    },
    [
      formData,
      dispatch,
      navigate,
      setCardFieldError,
      setDeliveryFieldError,
      clearAllErrors,
    ],
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-end md:items-center justify-center min-h-screen p-4 md:p-6"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-2xl bg-white shadow-soft border border-gray-100 md:max-w-lg"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-6 md:p-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-md-onSurface">Pay with credit card</h2>
            <button
              className="flex items-center justify-center w-8 h-8 text-md-onSurface/60 hover:bg-md-surfaceContainer hover:text-md-onPrimary rounded-full transition-colors"
              onClick={onClose}
              aria-label="Close"
            >
              <Icon name="close" size={20} />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <CardForm
              cardNumber={cardFormData.cardNumber}
              cardHolder={cardFormData.cardHolder}
              expMonth={cardFormData.expMonth}
              expYear={cardFormData.expYear}
              cvc={cardFormData.cvc}
              errors={cardErrors as Record<string, string>}
              onCardNumberChange={handleCardNumberChange}
              onExpiryChange={(e) => {
                const value = e.target.value.replace(/\D/g, '').slice(0, 4);
                const month = value.slice(0, 2);
                const year = value.slice(2, 4);
                if (value.length > 2) {
                  setCardField('expMonth', month);
                  setCardField('expYear', year);
                } else {
                  setCardField('expMonth', value);
                  setCardField('expYear', '');
                }
              }}
              onCvcChange={(e) => setCardField('cvc', e.target.value.replace(/\D/g, '').slice(0, 4))}
              onHolderChange={(e) => setCardField('cardHolder', e.target.value.toUpperCase())}
              isLoading={false}
              onSubmit={() => handleSubmit({ preventDefault: () => {} } as React.FormEvent)}
              isFormValid={isFormValid}
            />
            <DeliveryForm
              customerName={deliveryFormData.customerName}
              addressLine1={deliveryFormData.addressLine1}
              city={deliveryFormData.city}
              phoneNumber={deliveryFormData.phoneNumber}
              country={deliveryFormData.country}
              acceptTerms={deliveryFormData.acceptTerms}
              errors={deliveryErrors as Record<string, string>}
              onFieldChange={(field, value) => setDeliveryField(field as keyof typeof deliveryFormData, value)}
              onAcceptTermsChange={setAcceptTerms}
            />
            <PayButton isFormValid={isFormValid} />
          </form>

          <button
            className="mt-4 text-sm text-md-onSurfaceVariant hover:text-md-onPrimary underline block text-center"
            onClick={onClose}
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}

export default CardDeliveryModal;
