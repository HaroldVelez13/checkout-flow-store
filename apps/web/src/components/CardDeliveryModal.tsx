import { useState, useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { detectCardNetwork, getCardIcon } from '../utils/card-detection';
import { luhnValidate as luhnCheck } from '../utils/luhn';
import { setScreen, setLoading, setError } from '../slices/uiSlice';
import { setTransaction } from '../slices/transactionSlice';
import { clearCart } from '../slices/cartSlice';
import { api } from '../api';

interface CardDeliveryModalProps {
  onClose: () => void;
  productId: string;
  quantity: number;
}

export function CardDeliveryModal({
  onClose,
  productId,
  quantity,
}: CardDeliveryModalProps) {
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
  const [loading, setLoadingLocal] = useState(false);
  const [error, setErrorLocal] = useState<string | null>(null);

  useEffect(() => {
    setCardNetwork(detectCardNetwork(formData.cardNumber));
  }, [formData.cardNumber]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!luhnCheck(formData.cardNumber)) {
      setErrorLocal('Invalid card number (Luhn check failed)');
      return;
    }

    if (!formData.customerEmail || !formData.customerName) {
      setErrorLocal('Please fill in customer details');
      return;
    }

    if (!formData.acceptTerms) {
      setErrorLocal('You must accept the terms');
      return;
    }

    setLoadingLocal(true);
    dispatch(setLoading(true));

    try {
      const createResult = await api.createTransaction({
        productId,
        quantity,
        customerEmail: formData.customerEmail,
        customerName: formData.customerName,
        acceptanceToken: 'pending',
      });

      if (createResult.isErr()) {
        setErrorLocal(createResult.error.message);
        dispatch(setError(createResult.error.message));
        setLoadingLocal(false);
        dispatch(setLoading(false));
        return;
      }

      const transaction = createResult.value;

      const payResult = await api.processPayment({
        transactionId: transaction.id,
        cardToken: formData.cardNumber,
        installments: 1,
      });

      if (payResult.isErr()) {
        setErrorLocal(payResult.error.message);
        dispatch(setError(payResult.error.message));
        setLoadingLocal(false);
        dispatch(setLoading(false));
        return;
      }

      dispatch(
        setTransaction({
          id: payResult.value.id,
          reference: payResult.value.reference,
          amountInCents: payResult.value.amountInCents,
          currency: payResult.value.currency,
          status: payResult.value.status,
          productId,
          customerId: payResult.value.customerId ?? undefined,
        }),
      );

      dispatch(clearCart());
      dispatch(setScreen('summary'));
      navigate('/summary');

      setLoadingLocal(false);
      dispatch(setLoading(false));
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Unexpected error';
      setErrorLocal(msg);
      dispatch(setError(msg));
      setLoadingLocal(false);
      dispatch(setLoading(false));
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <h2>Payment Details</h2>

        {error && <div className="error-banner">{error}</div>}

        <form onSubmit={handleSubmit} className="payment-form">
          <div className="form-group">
            <label>Card Number</label>
            <input
              type="text"
              placeholder="1234 5678 9012 3456"
              value={formData.cardNumber}
              onChange={(e) => setFormData({ ...formData, cardNumber: e.target.value })}
              maxLength={19}
            />
            <div className="card-network-badge">
              {cardNetwork !== 'unknown' && (
                <span>
                  {getCardIcon(cardNetwork)} {cardNetwork}
                </span>
              )}
              {!luhnCheck(formData.cardNumber) && formData.cardNumber.length > 0 && (
                <span className="invalid">Invalid card number</span>
              )}
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Expiry Month</label>
              <input
                type="text"
                placeholder="MM"
                value={formData.expMonth}
                onChange={(e) => setFormData({ ...formData, expMonth: e.target.value })}
                maxLength={2}
              />
            </div>
            <div className="form-group">
              <label>Expiry Year</label>
              <input
                type="text"
                placeholder="YY"
                value={formData.expYear}
                onChange={(e) => setFormData({ ...formData, expYear: e.target.value })}
                maxLength={2}
              />
            </div>
            <div className="form-group">
              <label>CVC</label>
              <input
                type="text"
                placeholder="123"
                value={formData.cvc}
                onChange={(e) => setFormData({ ...formData, cvc: e.target.value })}
                maxLength={3}
              />
            </div>
          </div>

          <div className="form-group">
            <label>Card Holder</label>
            <input
              type="text"
              placeholder="JOHN DOE"
              value={formData.cardHolder}
              onChange={(e) => setFormData({ ...formData, cardHolder: e.target.value })}
            />
          </div>

          <div className="form-group">
            <label>Customer Email</label>
            <input
              type="email"
              placeholder="customer@example.com"
              value={formData.customerEmail}
              onChange={(e) => setFormData({ ...formData, customerEmail: e.target.value })}
            />
          </div>

          <div className="form-group">
            <label>Customer Name</label>
            <input
              type="text"
              placeholder="John Doe"
              value={formData.customerName}
              onChange={(e) => setFormData({ ...formData, customerName: e.target.value })}
            />
          </div>

          <div className="form-group checkbox-group">
            <label>
              <input
                type="checkbox"
                checked={formData.acceptTerms}
                onChange={(e) =>
                  setFormData({ ...formData, acceptTerms: e.target.checked })
                }
              />
              I accept the terms and conditions
            </label>
          </div>

          <button
            type="submit"
            className="submit-button"
            disabled={loading || !formData.acceptTerms}
          >
            {loading ? 'Processing...' : 'Pay Now'}
          </button>
        </form>

        <button className="close-button" onClick={onClose}>
          Cancel
        </button>
      </div>
    </div>
  );
}
