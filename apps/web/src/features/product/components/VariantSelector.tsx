/**
 * VariantSelector - presentational variant selection buttons.
 * Pure: same props => same output. Emits onSelect with selected variant.
 */

import { Button } from '@/shared/ui/Button.js';

interface VariantSelectorProps {
  variants: { id: string; name: string; stock: number }[];
  selectedVariantId: string | null;
  onSelect: (variantId: string) => void;
}

export function VariantSelector({
  variants,
  selectedVariantId,
  onSelect,
}: VariantSelectorProps) {
  return (
    <div className="space-y-3">
      <p className="text-sm font-medium text-md-onSurfaceVariant">Choose color</p>
      <div className="flex gap-3 flex-wrap">
        {variants.map((v) => {
          const isSelected = selectedVariantId === v.id;
          const vOut = v.stock <= 0;
          return (
            <Button
              key={v.id}
              variant={isSelected ? 'filled' : 'outlined'}
              size="sm"
              onClick={() => onSelect(v.id)}
              disabled={vOut}
              className="w-[120px] justify-between text-sm"
            >
              {v.name}
              {vOut && <span className="text-xs">Out</span>}
            </Button>
          );
        })}
      </div>
    </div>
  );
}

export default VariantSelector;
