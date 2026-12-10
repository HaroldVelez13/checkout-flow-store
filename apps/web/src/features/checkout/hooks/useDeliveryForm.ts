/**
 * Hook for delivery form state and validation logic.
 * Extracted from CardDeliveryModal for reuse and testability.
 */

import { useState, useCallback } from 'react';

interface FormData {
  customerName: string;
  addressLine1: string;
  city: string;
  phoneNumber: string;
  country: string;
  acceptTerms: boolean;
}

const DEFAULT_FORM: FormData = {
  customerName: '',
  addressLine1: '',
  city: '',
  phoneNumber: '',
  country: 'CO',
  acceptTerms: false,
};

interface FieldErrors {
  customerName?: string;
  addressLine1?: string;
  city?: string;
  phoneNumber?: string;
}

export function useDeliveryForm(initialCity = 'bogota') {
  const [formData, setFormData] = useState<FormData>(() => ({
    ...DEFAULT_FORM,
    city: initialCity,
  }));
  const [errors, setErrors] = useState<FieldErrors>({});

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
    setField,
    setAcceptTerms,
    clearErrors,
    setFieldError,
  };
}
