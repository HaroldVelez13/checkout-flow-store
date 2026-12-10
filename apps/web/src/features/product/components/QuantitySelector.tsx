/**
 * QuantitySelector - presentational quantity controls.
 * Pure: same props => same output. Emits onChange with new quantity.
 */

import { Button } from '@/shared/ui/Button.js';

interface QuantitySelectorProps {
  quantity: number;
  maxQuantity: number;
  disabled: boolean;
  onChange: (delta: number) => void;
}

export function QuantitySelector({
  quantity,
  maxQuantity,
  disabled,
  onChange,
}: QuantitySelectorProps) {
  const handleDecrease = () => {
    if (quantity > 1 && !disabled) onChange(-1);
  };

  const handleIncrease = () => {
    if (quantity < maxQuantity && !disabled) onChange(+1);
  };

  return (
    <div className="flex items-center gap-2">
      <Button
        variant="outlined"
        size="sm"
        onClick={handleDecrease}
        disabled={quantity <= 1 || disabled}
        icon="remove"
      />
      <span className="w-8 text-center font-medium text-md-onSurface">
        {quantity}
      </span>
      <Button
        variant="outlined"
        size="sm"
        onClick={handleIncrease}
        disabled={quantity >= maxQuantity || disabled}
        icon="add"
      />
    </div>
  );
}

export default QuantitySelector;
