import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { useState, useEffect } from 'react';
import { Icon } from '@/shared/ui/Icon.js';
import { useTransactionStatus } from '../hooks/useTransactionStatus.js';
import { Button } from '@/shared/ui/Button.js';
import { Card } from '@/shared/ui/Card.js';
import type { RootState } from '@/store.js';

type TransactionStatus = 'PENDING' | 'APPROVED' | 'DECLINED' | 'FAILED' | 'CANCELLED';

interface StatusPageProps {
  onComplete: () => void;
  transactionId: string;
}

export function StatusPage({ onComplete, transactionId }: StatusPageProps) {
  const navigate = useNavigate();

  const transaction = useSelector((state: RootState) => state.transaction);
  const { data: serverTransaction, isLoading, refetch } = useTransactionStatus(transactionId);

  // Server source of truth: never trust client status
  const status: TransactionStatus = (serverTransaction?.status ??
    transaction?.status ??
    'PENDING') as TransactionStatus;

  const [countdown, setCountdown] = useState(5);
  const [redirectTimer, setRedirectTimer] = useState<ReturnType<typeof setInterval> | null>(null);

  // Auto-redirect countdown on success
  useEffect(() => {
    if (status === 'APPROVED' && countdown > 0) {
      const timer = setInterval(() => {
        setCountdown((c) => (c > 1 ? c - 1 : 0));
      }, 1000);
      setRedirectTimer(timer);
      return () => clearInterval(timer);
    }
    return () => {
      if (redirectTimer) clearInterval(redirectTimer);
    };
  }, [status, countdown, redirectTimer]);

  // Auto-redirect when countdown reaches 0
  useEffect(() => {
    if (status === 'APPROVED' && countdown === 0) {
      onComplete();
      navigate('/');
    }
  }, [status, countdown, onComplete, navigate]);

  // Poll every 3s for pending transactions
  useEffect(() => {
    if (status === 'PENDING') {
      const timer = setInterval(() => {
        refetch();
      }, 3000);
      return () => clearInterval(timer);
    }
    return undefined;
  }, [status, refetch]);

  if (isLoading && !serverTransaction) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-md-primary mx-auto mb-4"></div>
          <p className="text-sm text-md-onSurfaceVariant">Waiting for confirmation...</p>
        </div>
      </div>
    );
  }

  // ── Pending ──
  if (status === 'PENDING') {
    return (
      <div className="min-h-screen bg-md-surface flex items-center justify-center p-4">
        <Card className="text-center w-full max-w-md">
          <div className="p-8">
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-md-primary mx-auto mb-6"></div>
            <h2 className="text-xl font-bold text-md-onSurface mb-2">Waiting for confirmation</h2>
            <p className="text-md-onSurfaceVariant mb-6">We’re verifying your payment with the bank.</p>
            <p className="text-sm text-md-onSurfaceVariant font-mono mb-4">Reference: {transactionId}</p>
            <p className="text-xs text-md-onSurfaceVariant/70 mb-8">Checking status every 3 seconds…</p>
            <Button variant="outlined" className="w-full" onClick={() => navigate('/')}>
              <Icon name="arrow_back" size={16} className="mr-2" />
              Cancel order
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  // ── Success ──
  if (status === 'APPROVED') {
    return (
      <div className="min-h-screen bg-md-surface flex items-center justify-center p-4">
        <Card className="text-center w-full max-w-md">
          <div className="p-8">
            <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-6">
              <Icon name="check_circle" size={32} filled className="text-green-600" />
            </div>
            <h2 className="text-2xl font-bold text-md-onSurface mb-2">Payment successful</h2>
            <p className="text-md-onSurfaceVariant mb-6">
              Your payment has been authorized and your order is confirmed.
            </p>
            <p className="text-sm text-md-onSurfaceVariant font-mono mb-6">Order: {transactionId}</p>

            <div className="space-y-3 text-left mb-8">
              <div className="flex items-start gap-3">
                <Icon name="local_shipping" size={16} className="text-md-onSurfaceVariant mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-md-onSurface">Delivery</p>
                  <p className="text-xs text-md-onSurfaceVariant">2-3 business days to your address</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Icon name="verified_user" size={16} className="text-md-onSurfaceVariant mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-md-onSurface">Tracking</p>
                  <p className="text-xs text-md-onSurfaceVariant">Track your order in your account</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Icon name="lock" size={16} className="text-md-onSurfaceVariant mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-md-onSurface">Support</p>
                  <p className="text-xs text-md-onSurfaceVariant">Contact us if you need help</p>
                </div>
              </div>
            </div>

            <p className="text-xs text-md-onSurfaceVariant/70 mb-6">
              Redirecting to products in {countdown}s…
            </p>
            <Button
              className="w-full min-h-[56px]"
              onClick={() => {
                onComplete();
                navigate('/');
              }}
              icon="arrow_back"
              iconPosition="leading"
            >
              Back to products
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  // ── Failed / Declined ──
  if (status === 'DECLINED' || status === 'FAILED') {
    return (
      <div className="min-h-screen bg-md-surface flex items-center justify-center p-4">
        <Card className="text-center w-full max-w-md">
          <div className="p-8">
            <div className="w-16 h-16 rounded-full bg-red-100 flex items-center justify-center mx-auto mb-6">
              <Icon name="error" size={32} className="text-red-600" />
            </div>
            <h2 className="text-2xl font-bold text-md-onSurface mb-2">Payment failed</h2>
            <p className="text-md-onSurfaceVariant mb-6">
              Your payment could not be completed. Please try again or contact support.
            </p>
            <p className="text-sm text-md-onSurfaceVariant font-mono mb-8">Reference: {transactionId}</p>
            <Button
              className="w-full min-h-[56px] mb-4"
              onClick={() => navigate('/card-delivery')}
              icon="refresh"
              iconPosition="leading"
            >
              Try again
            </Button>
            <Button variant="outlined" className="w-full" onClick={() => navigate('/')}>
              <Icon name="arrow_back" size={16} className="mr-2" />
              Back to products
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  // ── Cancelled ──
  return (
    <div className="min-h-screen bg-md-surface flex items-center justify-center p-4">
      <Card className="text-center w-full max-w-md">
        <div className="p-8">
          <Icon name="cancel" size={32} className="text-md-onSurfaceVariant mx-auto mb-4" />
          <h2 className="text-xl font-bold text-md-onSurface mb-2">Order cancelled</h2>
          <p className="text-md-onSurfaceVariant mb-6">Your order was cancelled.</p>
          <p className="text-sm text-md-onSurfaceVariant font-mono mb-8">Reference: {transactionId}</p>
          <Button className="w-full min-h-[56px]" onClick={() => navigate('/')}>
            <Icon name="arrow_back" size={16} className="mr-2" />
            Back to products
          </Button>
        </div>
      </Card>
    </div>
  );
}
