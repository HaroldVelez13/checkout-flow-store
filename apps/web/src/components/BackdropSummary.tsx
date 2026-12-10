import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { clearTransaction } from '../slices/transactionSlice';
import { clearCart } from '../slices/cartSlice';
import type { RootState } from '../store';
import { ArrowLeft, CheckCircle2, ShoppingCart } from 'lucide-react';

interface BackdropSummaryProps {
  onProceed: () => void;
}

export function BackdropSummary({ onProceed }: BackdropSummaryProps) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const transaction = useSelector((state: RootState) => state.transaction);

  const handleBack = () => {
    dispatch(clearTransaction());
    dispatch(clearCart());
    navigate('/');
  };

  const handleProceed = () => {
    dispatch(clearTransaction());
    dispatch(clearCart());
    onProceed();
  };

  return (
    <div className="screen summary">
      <div className="summary-card">
        <div className="summary-header">
          <CheckCircle2 size={48} className="success-icon" />
          <h2>Order Summary</h2>
        </div>

        <div className="summary-details">
          <div className="detail-row">
            <span className="label">Reference:</span>
            <span className="value">{transaction.reference ?? '—'}</span>
          </div>
          <div className="detail-row">
            <span className="label">Amount:</span>
            <span className="value">
              {transaction.amountInCents
                ? (transaction.amountInCents / 100).toFixed(2)
                : '—'}
              {transaction.currency ?? ''}
            </span>
          </div>
          <div className="detail-row">
            <span className="label">Product:</span>
            <span className="value">{transaction.productId ?? '—'}</span>
          </div>
          <div className="detail-row">
            <span className="label">Status:</span>
            <span className="value status-approved">
              {transaction.status ?? '—'}
            </span>
          </div>
        </div>

        <div className="summary-actions">
          <button className="btn-secondary" onClick={handleBack}>
            <ArrowLeft size={20} /> Back to Products
          </button>
          <button className="btn-primary" onClick={handleProceed}>
            <ShoppingCart size={20} /> New Order
          </button>
        </div>
      </div>
    </div>
  );
}
