import { useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { Icon } from '@/shared/ui/Icon.js';
import { luhnValidate } from '@/features/checkout/domain/Luhn.js';
import { setScreen, setError, setPaymentForm } from '@/slices/uiSlice.js';
import { Button } from '@/shared/ui/Button.js';
import { useCardForm } from '../hooks/useCardForm.js';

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
    formData,
    errors,
    cardBrand,
    handleCardNumberChange,
    setField,
    setAcceptTerms,
    clearErrors,
    setFieldError,
    isFormValid,
  } = useCardForm(deliveryCity);

  const setFormDataField = useCallback(
    (field: string, value: string) => {
      setField(field as keyof typeof formData, value);
    },
    [setField],
  );

  const handleSubmit = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();

      // Validate all fields
      const newErrors: Record<string, string> = {};
      if (formData.cardNumber.replace(/\D/g, '').length < 13) {
        newErrors.cardNumber = 'Incomplete card number';
      }
      if (!luhnValidate(formData.cardNumber)) {
        newErrors.cardNumber =
          newErrors.cardNumber ||
          'Invalid card number (Luhn check failed)';
      }
      if (formData.cardHolder.trim().length < 2) {
        newErrors.cardHolder = 'Enter card holder name';
      }
      if (
        formData.expMonth.length !== 2 ||
        formData.expYear.length !== 2 ||
        isNaN(parseInt(formData.expMonth, 10)) ||
        isNaN(parseInt(formData.expYear, 10))
      ) {
        newErrors.expMonth = 'Enter valid expiry date';
      }
      if (formData.cvc.length < 3 || !/^\d+$/.test(formData.cvc)) {
        newErrors.cvc = 'Enter valid CVC';
      }
      if (formData.customerName.trim().length < 2) {
        newErrors.customerName = 'Enter your full name';
      }
      if (formData.addressLine1.trim().length < 3) {
        newErrors.addressLine1 = 'Enter address line 1';
      }
      if (formData.city.trim().length < 2) {
        newErrors.city = 'Enter city';
      }
      if (formData.phoneNumber.replace(/\D/g, '').length < 7) {
        newErrors.phoneNumber = 'Enter valid phone number';
      }
      if (!formData.acceptTerms) {
        dispatch(setError('You must accept the terms'));
        return;
      }

      if (Object.keys(newErrors).length > 0) {
        Object.entries(newErrors).forEach(([field, message]) => {
          setFieldError(field, message);
        });
        return;
      }

      clearErrors();
      dispatch(setPaymentForm(formData));
      dispatch(setScreen('summary'));
      navigate('/summary');
    },
    [
      formData,
      dispatch,
      navigate,
      setFieldError,
      clearErrors,
    ],
  );

  const brandIconMap: Record<string, string> = {
    visa: 'credit_card',
    mastercard: 'credit_card',
    amex: 'credit_card',
    unknown: 'credit_card',
  };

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
            <h2 className="text-xl font-bold text-md-onSurface">
              Pay with credit card
            </h2>
            <button
              className="flex items-center justify-center w-8 h-8 text-md-onSurface/60 hover:bg-md-surfaceContainer hover:text-md-onPrimary rounded-full transition-colors"
              onClick={onClose}
              aria-label="Close"
            >
              <Icon name="close" size={20} />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Section 1: Card info */}
            <div className="space-y-4">
              <h3 className="text-sm font-semibold text-md-onSurfaceVariant uppercase tracking-wider">
                Card info
              </h3>

              <div className="space-y-2">
                <label className="block text-sm font-medium text-md-onSurfaceVariant">
                  Card number
                </label>
                <div className="relative">
                  <input
                    type="text"
                    autoComplete="cc-number"
                    inputMode="numeric"
                    value={formData.cardNumber}
                    onChange={handleCardNumberChange}
                    placeholder="1234 5678 9012 3456"
                    maxLength={19}
                    className={`w-full min-h-[48px] border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 ${
                      errors.cardNumber
                        ? 'border-red-500 focus:ring-red-500'
                        : 'border-md-outline focus:ring-md-primary/50'
                    } transition-colors`}
                  />
                  {cardBrand !== 'unknown' && (
                    <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1 px-2 py-1.5 rounded-lg bg-md-surfaceContainer border border-md-outline">
                      <Icon
                        name={brandIconMap[cardBrand]}
                        size={14}
                        className="text-md-onSurfaceVariant"
                      />
                      <span className="text-[10px] font-medium text-md-onSurfaceVariant uppercase">
                        {cardBrand}
                      </span>
                    </div>
                  )}
                  {!luhnValidate(formData.cardNumber) &&
                    formData.cardNumber.replace(/\D/g, '').length > 0 && (
                      <span className="absolute right-3 bottom-1 text-[10px] text-red-600">
                        Invalid card
                      </span>
                    )}
                  {errors.cardNumber && (
                    <p className="text-[11px] text-red-600 mt-1">
                      {errors.cardNumber}
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-md-onSurfaceVariant">
                      Expiry
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        autoComplete="cc-exp"
                        inputMode="numeric"
                        value={formData.expMonth}
                        onChange={(e) =>
                          setFormDataField(
                            'expMonth',
                            e.target.value.replace(/\D/g, '').slice(0, 2),
                          )
                        }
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
                        value={formData.expYear}
                        onChange={(e) =>
                          setFormDataField(
                            'expYear',
                            e.target.value.replace(/\D/g, '').slice(0, 2),
                          )
                        }
                        placeholder="YY"
                        maxLength={2}
                        className={`w-full min-h-[48px] border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 ${
                          errors.expMonth
                            ? 'border-red-500 focus:ring-red-500'
                            : 'border-md-outline focus:ring-md-primary/50'
                        }`}
                      />
                    </div>
                    {errors.expMonth && (
                      <p className="text-[11px] text-red-600">
                        {errors.expMonth}
                      </p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-md-onSurfaceVariant">
                      CVC
                    </label>
                    <input
                      type="text"
                      autoComplete="cc-csc"
                      inputMode="numeric"
                      value={formData.cvc}
                      onChange={(e) =>
                        setFormDataField(
                          'cvc',
                          e.target.value.replace(/\D/g, '').slice(0, 4),
                        )
                      }
                      placeholder="123"
                      maxLength={4}
                      className={`w-full min-h-[48px] border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 ${
                        errors.cvc
                          ? 'border-red-500 focus:ring-red-500'
                          : 'border-md-outline focus:ring-md-primary/50'
                      }`}
                    />
                    {errors.cvc && (
                      <p className="text-[11px] text-red-600">{errors.cvc}</p>
                    )}
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="block text-sm font-medium text-md-onSurfaceVariant">
                    Card holder
                  </label>
                  <input
                    type="text"
                    autoComplete="cc-name"
                    value={formData.cardHolder}
                    onChange={(e) =>
                      setFormDataField('cardHolder', e.target.value.toUpperCase())
                    }
                    placeholder="JOHN DOE"
                    className={`w-full min-h-[48px] border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 ${
                      errors.cardHolder
                        ? 'border-red-500 focus:ring-red-500'
                        : 'border-md-outline focus:ring-md-primary/50'
                    }`}
                  />
                  {errors.cardHolder && (
                    <p className="text-[11px] text-red-600">{errors.cardHolder}</p>
                  )}
                </div>
              </div>
            </div>

              {/* Section 2: Delivery info */}
              <div className="space-y-4 pt-6 border-t border-md-outlineVariant">
                <h3 className="text-sm font-semibold text-md-onSurfaceVariant uppercase tracking-wider">
                  Delivery info
                </h3>

                <div className="space-y-2">
                  <label className="block text-sm font-medium text-md-onSurfaceVariant">
                    Full name
                  </label>
                  <input
                    type="text"
                    autoComplete="name"
                    value={formData.customerName}
                    onChange={(e) =>
                      setFormDataField('customerName', e.target.value)
                    }
                    placeholder="John Doe"
                    className={`w-full min-h-[48px] border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 ${
                      errors.customerName
                        ? 'border-red-500 focus:ring-red-500'
                        : 'border-md-outline focus:ring-md-primary/50'
                    }`}
                  />
                  {errors.customerName && (
                    <p className="text-[11px] text-red-600">{errors.customerName}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <label className="block text-sm font-medium text-md-onSurfaceVariant">
                    Address line 1
                  </label>
                  <input
                    type="text"
                    autoComplete="address-line1"
                    value={formData.addressLine1}
                    onChange={(e) =>
                      setFormDataField('addressLine1', e.target.value)
                    }
                    placeholder="Calle 123 #45-67"
                    className={`w-full min-h-[48px] border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 ${
                      errors.addressLine1
                        ? 'border-red-500 focus:ring-red-500'
                        : 'border-md-outline focus:ring-md-primary/50'
                    }`}
                  />
                  {errors.addressLine1 && (
                    <p className="text-[11px] text-red-600">{errors.addressLine1}</p>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-md-onSurfaceVariant">
                      City
                    </label>
                    <input
                      type="text"
                      autoComplete="address-level2"
                      value={formData.city}
                      onChange={(e) => setFormDataField('city', e.target.value)}
                      placeholder="Bogotá"
                      className={`w-full min-h-[48px] border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 ${
                        errors.city
                          ? 'border-red-500 focus:ring-red-500'
                          : 'border-md-outline focus:ring-md-primary/50'
                      }`}
                    />
                    {errors.city && (
                      <p className="text-[11px] text-red-600">{errors.city}</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-md-onSurfaceVariant">
                      Phone
                    </label>
                    <input
                      type="tel"
                      autoComplete="tel"
                      inputMode="numeric"
                      value={formData.phoneNumber}
                      onChange={(e) =>
                        setFormDataField(
                          'phoneNumber',
                          e.target.value.replace(/\D/g, '').slice(0, 15),
                        )
                      }
                      placeholder="300 000 0000"
                      className={`w-full min-h-[48px] border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 ${
                        errors.phoneNumber
                          ? 'border-red-500 focus:ring-red-500'
                          : 'border-md-outline focus:ring-md-primary/50'
                      }`}
                    />
                    {errors.phoneNumber && (
                      <p className="text-[11px] text-red-600">{errors.phoneNumber}</p>
                    )}
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="block text-sm font-medium text-md-onSurfaceVariant">
                    Country
                  </label>
                  <input
                    type="text"
                    autoComplete="country"
                    value={formData.country}
                    readOnly
                    className="w-full min-h-[48px] border border-gray-300 rounded-lg px-3 py-2 text-sm bg-gray-50 text-md-onSurface"
                  />
                </div>

                <div className="flex items-start gap-2 pt-1">
                  <input
                    type="checkbox"
                    checked={formData.acceptTerms}
                    onChange={(e) => setAcceptTerms(e.target.checked)}
                    className="w-5 h-5 rounded border-md-outline text-md-primary focus:ring-md-primary"
                  />
                  <label className="text-sm text-md-onSurfaceVariant leading-none cursor-pointer select-none">
                    I accept the{' '}
                    <a href="#" className="text-md-primary hover:underline">
                      terms and conditions
                    </a>
                  </label>
                </div>
              </div>

              <Button
                type="submit"
                variant={isFormValid ? 'filled' : 'outlined'}
                className="min-h-[56px] w-full"
                disabled={!isFormValid}
                icon="lock"
                iconPosition="leading"
              >
                Pay
              </Button>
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
