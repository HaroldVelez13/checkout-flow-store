import { useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { Icon } from '@/shared/ui/Icon.js';
import { useTransactionStatus } from '../hooks/useTransactionStatus.js';
import { clearTransaction } from '@/slices/transactionSlice.js';
import { clearCart } from '@/slices/cartSlice.js';
import { setScreen } from '@/slices/uiSlice.js';
import { Button } from '@/shared/ui/Button.js';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/shared/ui/Card.js';

interface BackdropSummaryProps {
  onProceed: () => void;
  transactionId: string;
}

export function BackdropSummary({ onProceed, transactionId }: BackdropSummaryProps) {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { data: transaction, isLoading } = useTransactionStatus(transactionId);

  const handleBack = () => {
    dispatch(clearTransaction());
    dispatch(clearCart());
    navigate('/');
  };

  const handleProceed = () => {
    dispatch(clearTransaction());
    dispatch(clearCart());
    dispatch(setScreen('products'));
    onProceed();
  };

  if (isLoading || !transaction) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-md-primary mx-auto mb-4"></div>
          <p className="text-sm text-md-onSurfaceVariant">Loading order summary...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-md-surface py-8">
      <div className="max-w-md mx-auto px-4 sm:px-6 lg:px-8">
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Icon name="check_circle" size={32} filled className="text-green-600" />
              <CardTitle className="text-lg">Order Summary</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-md-onSurfaceVariant">Reference</span>
              <span className="text-sm font-medium text-md-onSurface">{transaction.reference}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-md-onSurfaceVariant">Amount</span>
              <span className="text-sm font-medium text-md-onSurface">
                {new Intl.NumberFormat('es-CO', {
                  style: 'currency',
                  currency: transaction.currency,
                }).format(transaction.amountInCents / 100)}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-md-onSurfaceVariant">Product</span>
              <span className="text-sm font-medium text-md-onSurface">Product #{transaction.productId}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-md-onSurfaceVariant">Customer</span>
              <span className="text-sm font-medium text-md-onSurface">Calle 123</span>
            </div>
            <div className="flex items-center justify-between pt-4 border-t border-md-outlineVariant">
              <span className="text-sm font-medium text-md-onSurfaceVariant">Status</span>
              <span className="text-sm font-medium text-green-600">{transaction.status}</span>
            </div>
          </CardContent>
          <CardFooter className="space-y-3">
            <Button
              variant="outlined"
              className="min-h-[48px] w-full"
              onClick={handleBack}
              icon="arrow_back"
              iconPosition="leading"
            >
              Back to Products
            </Button>
            <Button
              className="min-h-[56px] w-full"
              onClick={handleProceed}
              icon="shopping_cart"
              iconPosition="leading"
            >
              New Order
            </Button>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}
