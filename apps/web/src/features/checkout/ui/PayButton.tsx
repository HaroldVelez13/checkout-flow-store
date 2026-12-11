/**
 * PayButton - botón de pago MD3 Wompi.
 * Props: loading, onClick, total. Loading: spinner + "Pagando $X...".
 */

import { formatPrice } from '@/shared/lib/format-price.js';
import { Button } from '@/shared/ui/Button.js';

interface PayButtonProps {
  loading: boolean;
  onClick: () => void;
  totalCents: number;
}

export function PayButton({ loading, onClick, totalCents }: PayButtonProps) {
  return (
    <Button
      type="button"
      variant="filled"
      onClick={onClick}
      disabled={loading}
      className="w-full h-12 rounded-full bg-[#0F1F1A] text-white font-medium hover:bg-black disabled:opacity-50 disabled:cursor-not-allowed"
    >
      {loading ? (
        <span className="flex items-center gap-2">
          <span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
          Pagando {formatPrice(totalCents)}...
        </span>
      ) : (
        `Pagar ${formatPrice(totalCents)}`
      )}
    </Button>
  );
}

export default PayButton;
