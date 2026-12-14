/**
 * FeeBreakdown - desglose de cargos del pedido (base 5% + Wompi 1.5% + envío).
 * Pure: same props => same output. All amounts in cents.
 */

import { formatPrice } from '@/shared/lib/format-price';

interface FeeBreakdownProps {
  subtotalCents: number;
  baseFeeCents: number;
  wompiFeeCents: number;
  deliveryFeeCents: number;
  totalCents: number;
}

export function FeeBreakdown({
  subtotalCents,
  baseFeeCents,
  wompiFeeCents,
  deliveryFeeCents,
  totalCents,
}: FeeBreakdownProps) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between text-sm text-[#6B7280]">
        <span>Subtotal</span>
        <span>{formatPrice(subtotalCents)}</span>
      </div>
      <div className="flex items-center justify-between text-sm text-[#6B7280]">
        <span>Base 5%</span>
        <span>{formatPrice(baseFeeCents)}</span>
      </div>
      <div className="flex items-center justify-between text-sm text-[#6B7280]">
        <span>Comisión Wompi 1.5%</span>
        <span>{formatPrice(wompiFeeCents)}</span>
      </div>
      <div className="flex items-center justify-between text-sm text-[#6B7280]">
        <span>Envío Bogotá</span>
        <span>{formatPrice(deliveryFeeCents)}</span>
      </div>
      <div className="flex items-center justify-between pt-2 border-t border-[#E5E7EB]">
        <span className="font-bold text-[#0F1F1A]">Total</span>
        <span className="text-lg font-bold text-[#0F1F1A]">
          {formatPrice(totalCents)}
        </span>
      </div>
    </div>
  );
}

export default FeeBreakdown;
