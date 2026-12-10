/**
 * Hook for card form state and validation logic.
 * Extracted from CardDeliveryModal for reuse and testability.
 */

import { useState, useCallback } from 'react';
import { detectBrand, formatCardNumber, unformatCardNumber, type Brand } from '@/features/checkout/domain/card-brand.js';
import { luhnValidate } from '@/features/checkout/domain/Luhn.js';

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

export function useCardForm(initialCity = 'bogota') {
  const [formData, setFormData] = useState<FormData>(() => ({
    ...DEFAULT_FORM,
    city: initialCity,
  }));
  const [errors, setErrors] = useState<FieldErrors>({});
  const [cardBrand, setCardBrand] = useState<Brand>('unknown');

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
      const brand = detectBrand(digitsOnly);
      setCardBrand(brand);

      // Reformat and preserve caret
      const newValue = formatCardNumber(digitsOnly);
      const newCaret = computeNewCaret(
        caret,
        rawValue.length,
        unformatCardNumber(formData.cardNumber).length,
        digitsOnly.length,
        newValue.length,
      );

      setFormData((prev) => ({ ...prev, cardNumber: newValue }));

      // Clear card number error when typing
      if (errors.cardNumber) {
        const { cardNumber: _omit, ...rest } = errors;
        setErrors(rest);
      }

      // Set caret position after state update
      requestAnimationFrame(() => {
        input.setSelectionRange(newCaret, newCaret);
      });
    },
    [formData.cardNumber, errors.cardNumber],
  );

  const isLuhnValid = luhnValidate(formData.cardNumber);
  const isCardValid =
    formData.cardNumber.replace(/\D/g, '').length >= 13 && isLuhnValid;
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

  const setField = useCallback(
    (field: keyof FormData, value: string) => {
      setFormData((prev) => ({ ...prev, [field]: value }));
    },
    [],
  );

  const setAcceptTerms = useCallback((accepted: boolean) => {
    setFormData((prev) => ({ ...prev, acceptTerms: accepted }));
  }, []);

  const clearErrors = useCallback(() => {
    setErrors({});
  }, []);

  const setFieldError = useCallback((field: string, message: string) => {
    setErrors((prev) => ({ ...prev, [field]: message }));
  }, []);

  return {
    formData,
    errors,
    cardBrand,
    handleCardNumberChange,
    setField,
    setAcceptTerms,
    clearErrors,
    setFieldError,
    isLuhnValid,
    isCardValid,
    isExpValid,
    isCvcValid,
    isHolderValid,
    isNameValid,
    isAddressValid,
    isCityValid,
    isPhoneValid,
    isFormValid,
  };
}

/**
 * Pure helper: compute the new caret position after formatting.
 * No mutation, no side effects.
 */
function computeNewCaret(
  caret: number,
  rawValueLength: number,
  oldDigitsLen: number,
  newDigitsLen: number,
  newValueLength: number,
): number {
  if (rawValueLength === 0) return caret;
  if (newDigitsLen > oldDigitsLen) return newValueLength;
  if (newDigitsLen < oldDigitsLen) return Math.max(0, newValueLength);
  return caret;
}
