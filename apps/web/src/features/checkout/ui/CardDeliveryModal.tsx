import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { Loader2 } from 'lucide-react';
import { Icon } from '@/shared/ui/Icon.js';
import { detectCardNetwork } from '@/features/checkout/domain/card-detection.js';
import { luhnValidate } from '@/features/checkout/domain/Luhn.js';
import { setScreen, setLoading, setError } from '@/slices/uiSlice.js';
import { setTransaction } from '@/slices/transactionSlice.js';
import { clearCart } from '@/slices/cartSlice.js';
import { apiClient, request } from '@/shared/lib/apiClient.js';
import { Button } from '@/shared/ui/Button.js';
import { Input } from '@/shared/ui/Input.js';

interface CardDeliveryModalProps {
  onClose: () => void;
  productId: string;
  quantity: number;
}

export function CardDeliveryModal({ onClose, productId, quantity }: CardDeliveryModalProps) {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    cardNumber: '',
    expMonth: '',
    expYear: '',
    cvc: '',
    cardHolder: '',
    customerEmail: '',
    customerName: '',
    acceptTerms: false,
  });
  const [cardNetwork, setCardNetwork] = useState<'visa' | 'mastercard' | 'unknown'>('unknown');

  useEffect(() => {
    setCardNetwork(detectCardNetwork(formData.cardNumber));
  }, [formData.cardNumber]);

  const isLuhnValid = luhnValidate(formData.cardNumber);
  const isFormValid =
    isLuhnValid &&
    formData.customerEmail &&
    formData.customerName &&
    formData.acceptTerms;

  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!isLuhnValid) {
      dispatch(setError('Invalid card number (Luhn check failed)'));
      return;
    }

    if (!formData.customerEmail || !formData.customerName) {
      dispatch(setError('Please fill in customer details'));
      return;
    }

    if (!formData.acceptTerms) {
      dispatch(setError('You must accept the terms'));
      return;
    }

    setSubmitting(true);
    dispatch(setLoading(true));

    try {
      const createResult = await request<{ id: string; reference: string; amountInCents: number; currency: string; status: string; productId: string; customerId?: string }>(() =>
        apiClient.post('/transactions', {
          productId,
          quantity,
          customerEmail: formData.customerEmail,
          customerName: formData.customerName,
          acceptanceToken: 'pending',
        }),
      );

      if (createResult.isErr()) {
        setSubmitting(false);
        dispatch(setLoading(false));
        dispatch(setError(createResult.error.message));
        return;
      }

      const transaction = createResult.value;

      const payResult = await request<{ id: string; reference: string; amountInCents: number; currency: string; status: string; productId: string; customerId?: string }>(() =>
        apiClient.post(`/transactions/${transaction.id}/pay`, {
          cardToken: formData.cardNumber,
          installments: 1,
        }),
      );

      if (payResult.isErr()) {
        setSubmitting(false);
        dispatch(setLoading(false));
        dispatch(setError(payResult.error.message));
        return;
      }

      const paidTransaction = payResult.value;

      dispatch(
        setTransaction({
          id: paidTransaction.id,
          reference: paidTransaction.reference,
          amountInCents: paidTransaction.amountInCents,
          currency: paidTransaction.currency,
          status: paidTransaction.status,
          productId,
          customerId: paidTransaction.customerId ?? undefined,
        }),
      );
      dispatch(clearCart());
      dispatch(setScreen('summary'));
      navigate('/summary');

      setSubmitting(false);
      dispatch(setLoading(false));
    } catch (error) {
      setSubmitting(false);
      dispatch(setLoading(false));
      const msg = error instanceof Error ? error.message : 'Unexpected error';
      dispatch(setError(msg));
    }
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
            <h2 className="text-xl font-bold text-md-onSurface">Payment Details</h2>
            <button
              className="flex items-center justify-center w-8 h-8 text-md-onSurface/60 hover:bg-md-surfaceContainer hover:text-md-onPrimary rounded-full transition-colors"
              onClick={onClose}
            >
              <Icon name="close" size={20} />
            </button>
          </div>

          {submitting ? (
            <div className="flex flex-col items-center justify-center py-8">
              <Loader2 className="w-8 h-8 text-md-primary animate-spin" />
              <p className="mt-3 text-sm text-md-onSurfaceVariant">Processing payment...</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="space-y-2">
                <label className="block text-sm font-medium text-md-onSurfaceVariant">Card Number</label>
                <Input
                  type="text"
                  placeholder="1234 5678 9012 3456"
                  value={formData.cardNumber}
                  onChange={(e) => setFormData({ ...formData, cardNumber: e.target.value })}
                  maxLength={19}
                  error={!isLuhnValid && formData.cardNumber.length > 0 ? 'Invalid card number' : undefined}
                />
                <div className="flex items-center gap-2 mt-1">
                  {cardNetwork !== 'unknown' && (
                    <div className="flex items-center gap-1 px-2 py-1 rounded-lg bg-gray-100">
                      <Icon name="credit_card" size={14} className="text-md-onSurfaceVariant" />
                      <span className="text-xs font-medium text-md-onSurfaceVariant capitalize">{cardNetwork}</span>
                    </div>
                  )}
                  {!isLuhnValid && formData.cardNumber.length > 0 && (
                    <span className="text-xs text-red-600">Invalid card number</span>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-md-onSurfaceVariant">Expiry Month</label>
                  <Input
                    type="text"
                    placeholder="MM"
                    value={formData.expMonth}
                    onChange={(e) => setFormData({ ...formData, expMonth: e.target.value })}
                    maxLength={2}
                  />
                </div>
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-md-onSurfaceVariant">Expiry Year</label>
                  <Input
                    type="text"
                    placeholder="YY"
                    value={formData.expYear}
                    onChange={(e) => setFormData({ ...formData, expYear: e.target.value })}
                    maxLength={2}
                  />
                </div>
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-md-onSurfaceVariant">CVC</label>
                  <Input
                    type="text"
                    placeholder="123"
                    value={formData.cvc}
                    onChange={(e) => setFormData({ ...formData, cvc: e.target.value })}
                    maxLength={3}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-medium text-md-onSurfaceVariant">Card Holder</label>
                <Input
                  type="text"
                  placeholder="JOHN DOE"
                  value={formData.cardHolder}
                  onChange={(e) => setFormData({ ...formData, cardHolder: e.target.value })}
                />
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-medium text-md-onSurfaceVariant">Customer Email</label>
                <Input
                  type="email"
                  placeholder="customer@example.com"
                  value={formData.customerEmail}
                  onChange={(e) => setFormData({ ...formData, customerEmail: e.target.value })}
                />
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-medium text-md-onSurfaceVariant">Customer Name</label>
                <Input
                  type="text"
                  placeholder="John Doe"
                  value={formData.customerName}
                  onChange={(e) => setFormData({ ...formData, customerName: e.target.value })}
                />
              </div>

              <div className="flex items-start gap-2 pt-2">
                <input
                  type="checkbox"
                  checked={formData.acceptTerms}
                  onChange={(e) => setFormData({ ...formData, acceptTerms: e.target.checked })}
                  className="w-5 h-5 rounded border-md-outline text-md-primary focus:ring-md-primary"
                />
                <label className="text-sm text-md-onSurfaceVariant leading-none cursor-pointer select-none">
                  I accept the <a href="#" className="text-md-primary hover:underline">terms and conditions</a>
                </label>
              </div>

              <Button
                type="submit"
                className="min-h-[56px] w-full"
                disabled={submitting || !isFormValid}
                icon="lock"
                iconPosition="leading"
              >
                {submitting ? 'Processing...' : 'Pay Now'}
              </Button>
            </form>
          )}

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
