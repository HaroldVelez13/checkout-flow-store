/**
 * PayButton - presentational submit button for the payment form.
 * Pure: same props => same output.
 */

import { Button } from '@/shared/ui/Button.js';

interface PayButtonProps {
  isFormValid: boolean;
  isLoading?: boolean;
  onClick?: () => void;
}

export function PayButton({ isFormValid, isLoading = false, onClick }: PayButtonProps) {
  return (
    <Button
      type="submit"
      variant={isFormValid ? 'filled' : 'outlined'}
      className="min-h-[56px] w-full"
      disabled={!isFormValid || isLoading}
      onClick={onClick}
      icon="lock"
      iconPosition="leading"
    >
      {isLoading ? 'Processing...' : 'Pay'}
    </Button>
  );
}

export default PayButton;
