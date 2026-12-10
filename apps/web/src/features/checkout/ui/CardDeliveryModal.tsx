import { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { Icon } from '@/shared/ui/Icon.js';
import { detectCardBrand, formatCardNumber, unformatCardNumber, type CardBrand } from '@/features/checkout/domain/card-format.js';
import { luhnValidate } from '@/features/checkout/domain/Luhn.js';
import { setScreen, setError, setPaymentForm } from '@/slices/uiSlice.js';
import { Button } from '@/shared/ui/Button.js';

interface CardDeliveryModalProps {
  onClose: () => void;
  _productId: string;
  _quantity: number;
  _unitPriceCents: number;
  _currency: string;
  deliveryCity?: string;
}

interface FormData {
  cardNumber: string;
  cardHolder: string;
  expMonth: string;
  expYear: string;
  cvc: string;
  customerName: string;
  addressLine1: string;
  city: string;
  phoneNumber: string;
  country: string;
  acceptTerms: boolean;
}

interface FieldErrors {
  cardNumber?: string;
  cardHolder?: string;
  expMonth?: string;
  expYear?: string;
  cvc?: string;
  customerName?: string;
  addressLine1?: string;
  city?: string;
  phoneNumber?: string;
}

const DEFAULT_FORM: FormData = {
  cardNumber: '',
  cardHolder: '',
  expMonth: '',
  expYear: '',
  cvc: '',
  customerName: '',
  addressLine1: '',
  city: '',
  phoneNumber: '',
  country: 'CO',
  acceptTerms: false,
};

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

  const [formData, setFormData] = useState<FormData>(() => ({ ...DEFAULT_FORM, city: deliveryCity }));
  const [errors, setErrors] = useState<FieldErrors>({});
  const [cardBrand, setCardBrand] = useState<CardBrand>('unknown');
  const [cardInputCaret, setCardInputCaret] = useState(0);
  const cardInputRef = useRef<HTMLInputElement>(null);

  // Card number input with caret-preserving formatting
  const handleCardNumberChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const input = e.target;
      const rawValue = input.value;
      const caret = input.selectionStart ?? 0;

      // Only allow digits
      if (!/^[\d\s]*$/.test(rawValue)) {
        return;
      }

      const digitsOnly = unformatCardNumber(rawValue);
      const brand = detectCardBrand(digitsOnly);
      setCardBrand(brand);

      // Reformat and preserve caret
      let newValue = formatCardNumber(digitsOnly);
      let newCaret = caret;

      // Adjust caret for spaces
      if (rawValue.length > 0) {
        const oldDigitsLen = unformatCardNumber(formData.cardNumber).length;
        const newDigitsLen = digitsOnly.length;
        if (newDigitsLen > oldDigitsLen) {
          newCaret = newValue.length;
        } else if (newDigitsLen < oldDigitsLen) {
          newCaret = Math.max(0, newValue.length);
        }
      }

      setFormData((prev) => ({ ...prev, cardNumber: newValue }));
      setCardInputCaret(newCaret);

      // Clear card number error when typing
      if (errors.cardNumber) {
        const { cardNumber: _omit, ...rest } = errors;
        setErrors(rest);
      }
    },
    [formData.cardNumber, errors.cardNumber],
  );

  useEffect(() => {
    if (cardInputRef.current) {
      cardInputRef.current.setSelectionRange(cardInputCaret, cardInputCaret);
    }
  }, [cardInputCaret]);

  const isLuhnValid = luhnValidate(formData.cardNumber);
  const isCardValid = formData.cardNumber.replace(/\D/g, '').length >= 13 && isLuhnValid;
  const isExpValid =
    formData.expMonth.length === 2 &&
    formData.expYear.length === 2 &&
    !isNaN(parseInt(formData.expMonth, 10)) &&
    !isNaN(parseInt(formData.expYear, 10));
  const isCvcValid = formData.cvc.length >= 3 && /^\d+$/.test(formData.cvc);
  const isHolderValid = formData.cardHolder.trim().length >= 2;
  const isNameValid = formData.customerName.trim().length >= 2;
  const isAddressValid = formData.addressLine1.trim().length >= 3;
  const isCityValid = formData.city.trim().length >= 2;
  const isPhoneValid = formData.phoneNumber.replace(/\D/g, '').length >= 7;

  const isFormValid =
    isCardValid &&
    isExpValid &&
    isCvcValid &&
    isHolderValid &&
    isNameValid &&
    isAddressValid &&
    isCityValid &&
    isPhoneValid &&
    formData.acceptTerms;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validate all fields
    const newErrors: FieldErrors = {};
    if (!isCardValid) {
      newErrors.cardNumber = isLuhnValid ? 'Incomplete card number' : 'Invalid card number (Luhn check failed)';
    }
    if (!isHolderValid) newErrors.cardHolder = 'Enter card holder name';
    if (!isExpValid) newErrors.expMonth = 'Enter valid expiry date';
    if (!isCvcValid) newErrors.cvc = 'Enter valid CVC';
    if (!isNameValid) newErrors.customerName = 'Enter your full name';
    if (!isAddressValid) newErrors.addressLine1 = 'Enter address line 1';
    if (!isCityValid) newErrors.city = 'Enter city';
    if (!isPhoneValid) newErrors.phoneNumber = 'Enter valid phone number';
    if (!formData.acceptTerms) {
      dispatch(setError('You must accept the terms'));
      return;
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    dispatch(setPaymentForm(formData));
    dispatch(setScreen('summary'));
    navigate('/summary');
  };

  const brandIconMap: Record<CardBrand, string> = {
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
              {/* Section 1: Card info */}
              <div className="space-y-4">
                <h3 className="text-sm font-semibold text-md-onSurfaceVariant uppercase tracking-wider">Card info</h3>

                <div className="space-y-2">
                  <label className="block text-sm font-medium text-md-onSurfaceVariant">
                    Card number
                  </label>
                  <div className="relative">
                    <input
                      ref={cardInputRef}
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
                        <Icon name={brandIconMap[cardBrand]} size={14} className="text-md-onSurfaceVariant" />
                        <span className="text-[10px] font-medium text-md-onSurfaceVariant uppercase">
                          {cardBrand}
                        </span>
                      </div>
                    )}
                    {!isLuhnValid && formData.cardNumber.replace(/\D/g, '').length > 0 && (
                      <span className="absolute right-3 bottom-1 text-[10px] text-red-600">
                        Invalid card
                      </span>
                    )}
                  </div>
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
                        value={formData.expMonth}
                        onChange={(e) => {
                          const v = e.target.value.replace(/\D/g, '').slice(0, 2);
                          setFormData((prev) => ({ ...prev, expMonth: v }));
                        }}
                        placeholder="MM"
                        maxLength={2}
                        className={`w-full min-h-[48px] border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 ${
                          errors.expMonth ? 'border-red-500 focus:ring-red-500' : 'border-md-outline focus:ring-md-primary/50'
                        }`}
                      />
                      <input
                        type="text"
                        autoComplete="cc-exp"
                        inputMode="numeric"
                        value={formData.expYear}
                        onChange={(e) => {
                          const v = e.target.value.replace(/\D/g, '').slice(0, 2);
                          setFormData((prev) => ({ ...prev, expYear: v }));
                        }}
                        placeholder="YY"
                        maxLength={2}
                        className={`w-full min-h-[48px] border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 ${
                          errors.expMonth ? 'border-red-500 focus:ring-red-500' : 'border-md-outline focus:ring-md-primary/50'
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
                      value={formData.cvc}
                      onChange={(e) => {
                        const v = e.target.value.replace(/\D/g, '').slice(0, 4);
                        setFormData((prev) => ({ ...prev, cvc: v }));
                      }}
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
                    value={formData.cardHolder}
                    onChange={(e) => setFormData((prev) => ({ ...prev, cardHolder: e.target.value.toUpperCase() }))}
                    placeholder="JOHN DOE"
                    className={`w-full min-h-[48px] border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 ${
                      errors.cardHolder ? 'border-red-500 focus:ring-red-500' : 'border-md-outline focus:ring-md-primary/50'
                    }`}
                  />
                  {errors.cardHolder && <p className="text-[11px] text-red-600">{errors.cardHolder}</p>}
                </div>
              </div>

              {/* Section 2: Delivery info */}
              <div className="space-y-4 pt-6 border-t border-md-outlineVariant">
                <h3 className="text-sm font-semibold text-md-onSurfaceVariant uppercase tracking-wider">Delivery info</h3>

                <div className="space-y-2">
                  <label className="block text-sm font-medium text-md-onSurfaceVariant">Full name</label>
                  <input
                    type="text"
                    autoComplete="name"
                    value={formData.customerName}
                    onChange={(e) => setFormData((prev) => ({ ...prev, customerName: e.target.value }))}
                    placeholder="John Doe"
                    className={`w-full min-h-[48px] border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 ${
                      errors.customerName ? 'border-red-500 focus:ring-red-500' : 'border-md-outline focus:ring-md-primary/50'
                    }`}
                  />
                  {errors.customerName && <p className="text-[11px] text-red-600">{errors.customerName}</p>}
                </div>

                <div className="space-y-2">
                  <label className="block text-sm font-medium text-md-onSurfaceVariant">Address line 1</label>
                  <input
                    type="text"
                    autoComplete="address-line1"
                    value={formData.addressLine1}
                    onChange={(e) => setFormData((prev) => ({ ...prev, addressLine1: e.target.value }))}
                    placeholder="Calle 123 #45-67"
                    className={`w-full min-h-[48px] border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 ${
                      errors.addressLine1 ? 'border-red-500 focus:ring-red-500' : 'border-md-outline focus:ring-md-primary/50'
                    }`}
                  />
                  {errors.addressLine1 && <p className="text-[11px] text-red-600">{errors.addressLine1}</p>}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-md-onSurfaceVariant">City</label>
                    <input
                      type="text"
                      autoComplete="address-level2"
                      value={formData.city}
                      onChange={(e) => setFormData((prev) => ({ ...prev, city: e.target.value }))}
                      placeholder="Bogotá"
                      className={`w-full min-h-[48px] border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 ${
                        errors.city ? 'border-red-500 focus:ring-red-500' : 'border-md-outline focus:ring-md-primary/50'
                      }`}
                    />
                    {errors.city && <p className="text-[11px] text-red-600">{errors.city}</p>}
                  </div>

                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-md-onSurfaceVariant">Phone</label>
                    <input
                      type="tel"
                      autoComplete="tel"
                      inputMode="numeric"
                      value={formData.phoneNumber}
                      onChange={(e) => {
                        const v = e.target.value.replace(/\D/g, '').slice(0, 15);
                        setFormData((prev) => ({ ...prev, phoneNumber: v }));
                      }}
                      placeholder="300 000 0000"
                      className={`w-full min-h-[48px] border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 ${
                        errors.phoneNumber ? 'border-red-500 focus:ring-red-500' : 'border-md-outline focus:ring-md-primary/50'
                      }`}
                    />
                    {errors.phoneNumber && <p className="text-[11px] text-red-600">{errors.phoneNumber}</p>}
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="block text-sm font-medium text-md-onSurfaceVariant">Country</label>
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
                    onChange={(e) => setFormData((prev) => ({ ...prev, acceptTerms: e.target.checked }))}
                    className="w-5 h-5 rounded border-md-outline text-md-primary focus:ring-md-primary"
                  />
                  <label className="text-sm text-md-onSurfaceVariant leading-none cursor-pointer select-none">
                    I accept the <a href="#" className="text-md-primary hover:underline">terms and conditions</a>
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
