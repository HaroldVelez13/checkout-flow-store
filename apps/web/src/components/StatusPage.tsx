import { useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { setLoading } from '../slices/uiSlice';
import { api } from '../api';
import { Loader2, AlertCircle, CheckCircle2, RefreshCw } from 'lucide-react';

interface StatusPageProps {
  transactionId: string;
  onComplete: () => void;
}

export function StatusPage({ transactionId, onComplete }: StatusPageProps) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [status, setStatus] = useState<string>('PENDING');
  const [polling, setPolling] = useState(true);

  useEffect(() => {
    const checkStatus = async () => {
      const result = await api.getTransaction(transactionId);
      if (result.isOk()) {
        setStatus(result.value.status);
        if (result.value.status !== 'PENDING') {
          setPolling(false);
          dispatch(setLoading(false));
        }
      }
    };

    checkStatus();

    if (polling) {
      const timer = setInterval(checkStatus, 3000);
      return () => clearInterval(timer);
    }
  }, [transactionId, polling]);

  useEffect(() => {
    if (status === 'APPROVED' || status === 'DECLINED' || status === 'FAILED') {
      const timer = setTimeout(() => {
        onComplete();
        navigate('/');
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [status, onComplete, navigate]);

  if (status === 'APPROVED') {
    return (
      <div className="screen status success">
        <div className="status-card">
          <CheckCircle2 size={64} className="status-icon success" />
          <h2>Payment Approved</h2>
          <p>Your transaction has been completed successfully.</p>
          <p className="reference">Reference: {transactionId}</p>
          <p>Redirecting to products...</p>
        </div>
      </div>
    );
  }

  if (status === 'DECLINED' || status === 'FAILED') {
    return (
      <div className="screen status error">
        <div className="status-card">
          <AlertCircle size={64} className="status-icon error" />
          <h2>Payment {status.toLowerCase()}</h2>
          <p>Your transaction could not be completed.</p>
          <p className="reference">Reference: {transactionId}</p>
          <button className="btn-retry" onClick={() => navigate('/')}>
            <RefreshCw size={20} /> Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="screen status pending">
      <div className="status-card">
        <div className="spinner">
          <Loader2 size={48} className="spinning" />
        </div>
        <h2>Processing Payment</h2>
        <p>Please wait while we process your transaction.</p>
        <p className="reference">Reference: {transactionId}</p>
        <div className="polling-indicator">
          Checking status every 3 seconds...
        </div>
      </div>
    </div>
  );
}
