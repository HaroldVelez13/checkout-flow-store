import { useNavigate } from 'react-router-dom';
import { Icon } from '@/shared/ui/Icon.js';
import { useTransactionStatus } from '../hooks/useTransactionStatus.js';
import { Button } from '@/shared/ui/Button.js';
import { Card } from '@/shared/ui/Card.js';

interface StatusPageProps {
  onComplete: () => void;
  transactionId: string;
}

export function StatusPage({ onComplete, transactionId }: StatusPageProps) {
  const navigate = useNavigate();

  const { data: transaction, isLoading } = useTransactionStatus(transactionId);
  const status = transaction?.status ?? 'PENDING';

  if (isLoading && !transaction) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-md-primary mx-auto mb-4"></div>
          <p className="text-sm text-md-onSurfaceVariant">Processing payment...</p>
        </div>
      </div>
    );
  }

  if (status === 'APPROVED') {
    onComplete();
    return (
      <div className="min-h-screen bg-md-surface flex items-center justify-center p-4">
        <Card className="text-center">
          <div className="p-8">
            <Icon name="check_circle" size={64} filled className="text-green-600 mx-auto mb-4" />
            <h2 className="text-xl font-bold text-md-onSurface mb-2">Payment Approved</h2>
            <p className="text-md-onSurfaceVariant mb-4">Your transaction has been completed successfully.</p>
            <p className="text-sm text-md-onSurfaceVariant font-mono mb-6">Reference: {transactionId}</p>
            <Button className="w-full" onClick={() => navigate('/')} icon="refresh" iconPosition="leading">
              Back to Products
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  if (status === 'DECLINED' || status === 'FAILED') {
    return (
      <div className="min-h-screen bg-md-surface flex items-center justify-center p-4">
        <Card className="text-center">
          <div className="p-8">
            <Icon name="error" size={64} className="text-red-600 mx-auto mb-4" />
            <h2 className="text-xl font-bold text-md-onSurface mb-2">Payment {status.toLowerCase()}</h2>
            <p className="text-md-onSurfaceVariant mb-4">Your transaction could not be completed.</p>
            <p className="text-sm text-md-onSurfaceVariant font-mono mb-6">Reference: {transactionId}</p>
            <Button variant="outlined" className="w-full" onClick={() => navigate('/')} icon="refresh" iconPosition="leading">
              Try Again
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-md-surface flex items-center justify-center p-4">
      <Card className="text-center">
        <div className="p-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-md-primary mx-auto mb-4"></div>
          <h2 className="text-xl font-bold text-md-onSurface mb-2">Processing Payment</h2>
          <p className="text-md-onSurfaceVariant mb-2">Please wait while we process your transaction.</p>
          <p className="text-sm text-md-onSurfaceVariant font-mono mb-4">Reference: {transactionId}</p>
          <p className="text-xs text-md-onSurfaceVariant/70">Checking status every 3 seconds...</p>
        </div>
      </Card>
    </div>
  );
}
