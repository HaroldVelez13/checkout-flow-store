/**
 * QuantitySelector - quantity controls for the cart.
 * Props: value, min 1, max stock, onChange.
 * Buttons - + h-8 w-8 rounded-full border, input centered.
 * No let, pure.
 */

import { Button } from '@/shared/ui/Button.js';

interface QuantitySelectorProps {
  value: number;
  min?: number;
  max: number;
  onChange: (value: number) => void;
  disabled?: boolean;
}

export function QuantitySelector({
  value,
  min = 1,
  max,
  onChange,
  disabled = false,
}: QuantitySelectorProps) {
  const handleDecrease = () => {
    if (value <= min || disabled) return;
    onChange(value - 1);
  };

  const handleIncrease = () => {
    if (value >= max || disabled) return;
    onChange(value + 1);
  };

  return (
    <div className="flex items-center gap-1.5">
      <button
        type="button"
        onClick={handleDecrease}
        disabled={value <= min || disabled}
        className="h-8 w-8 rounded-full border border-[#E5E7EB] bg-white text-[#0F1F1A] flex items-center justify-center text-xs font-medium hover:bg-[#F5F5F5] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        aria-label="Decrease quantity"
      >
        −
      </button>
      <input
        type="number"
        value={value}
        readOnly
        className="w-8 text-center font-medium text-[#0F1F1A] text-sm border-none bg-transparent focus:outline-none"
        aria-label="Quantity"
      />
      <button
        type="button"
        onClick={handleIncrease}
        disabled={value >= max || disabled}
        className="h-8 w-8 rounded-full border border-[#E5E7EB] bg-white text-[#0F1F1A] flex items-center justify-center text-xs font-medium hover:bg-[#F5F5F5] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        aria-label="Increase quantity"
      >
        +
      </button>
    </div>
  );
}

export default QuantitySelector;
