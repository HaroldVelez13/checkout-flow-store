import { useNavigate } from 'react-router-dom';
import { AlertCircle, CheckCircle2, RefreshCw } from 'lucide-react';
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
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-wompi-purple mx-auto mb-4"></div>
          <p className="text-sm text-gray-600">Processing payment...</p>
        </div>
      </div>
    );
  }

  if (status === 'APPROVED') {
    onComplete();
    return (
      <div className="min-h-screen bg-wompi-bg flex items-center justify-center p-4">
        <Card className="text-center">
          <div className="p-8">
            <CheckCircle2 size={64} className="text-green-600 mx-auto mb-4" />
            <h2 className="text-xl font-bold text-gray-900 mb-2">Payment Approved</h2>
            <p className="text-gray-600 mb-4">Your transaction has been completed successfully.</p>
            <p className="text-sm text-gray-500 font-mono mb-6">Reference: {transactionId}</p>
            <Button className="w-full" onClick={() => navigate('/')}>
              <RefreshCw size={16} className="mr-2" />
              Back to Products
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  if (status === 'DECLINED' || status === 'FAILED') {
    return (
      <div className="min-h-screen bg-wompi-bg flex items-center justify-center p-4">
        <Card className="text-center">
          <div className="p-8">
            <AlertCircle size={64} className="text-red-600 mx-auto mb-4" />
            <h2 className="text-xl font-bold text-gray-900 mb-2">Payment {status.toLowerCase()}</h2>
            <p className="text-gray-600 mb-4">Your transaction could not be completed.</p>
            <p className="text-sm text-gray-500 font-mono mb-6">Reference: {transactionId}</p>
            <Button variant="outline" className="w-full" onClick={() => navigate('/')}>
              <RefreshCw size={16} className="mr-2" />
              Try Again
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-wompi-bg flex items-center justify-center p-4">
      <Card className="text-center">
        <div className="p-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-wompi-purple mx-auto mb-4"></div>
          <h2 className="text-xl font-bold text-gray-900 mb-2">Processing Payment</h2>
          <p className="text-gray-600 mb-2">Please wait while we process your transaction.</p>
          <p className="text-sm text-gray-500 font-mono mb-4">Reference: {transactionId}</p>
          <p className="text-xs text-gray-400">Checking status every 3 seconds...</p>
        </div>
      </Card>
    </div>
  );
}
