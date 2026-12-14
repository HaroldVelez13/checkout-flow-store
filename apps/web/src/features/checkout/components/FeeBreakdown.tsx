/**
 * FeeBreakdown - desglose de cargos del pedido (base 5% + Wompi 1.5% + envío).
 * Pure: same props => same output. All amounts in cents.
 * Format: es-CO COP 0 decimals.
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
    <div className="space-y-2 pt-2 border-t border-[#E5E7EB]">
      <div className="flex items-center justify-between text-xs text-[#6B7280]">
        <span>Subtotal</span>
        <span className="font-medium text-[#0F1F1A]">
          {formatPrice(subtotalCents)}
        </span>
      </div>
      <div className="flex items-center justify-between text-xs text-[#6B7280]">
        <span>Base 5%</span>
        <span className="font-medium text-[#0F1F1A]">
          {formatPrice(baseFeeCents)}
        </span>
      </div>
      <div className="flex items-center justify-between text-xs text-[#6B7280]">
        <span>Comisión Wompi 1.5%</span>
        <span className="font-medium text-[#0F1F1A]">
          {formatPrice(wompiFeeCents)}
        </span>
      </div>
      <div className="flex items-center justify-between text-xs text-[#6B7280]">
        <span>Envío Bogotá</span>
        <span className="font-medium text-[#0F1F1A]">
          {formatPrice(deliveryFeeCents)}
        </span>
      </div>
      <div className="flex items-center justify-between pt-2 border-t border-[#0F1F1A] mt-1">
        <span className="text-sm font-bold text-[#0F1F1A]">Total</span>
        <span className="text-base font-bold text-[#0F1F1A]">
          {formatPrice(totalCents)}
        </span>
      </div>
    </div>
  );
}
