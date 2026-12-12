/**
 * FeeBreakdown - desglose de cargos del pedido (Wompi 1.5%).
 * Pure: same props => same output. All amounts in cents.
 * Format: es-CO COP 0 decimals.
 */

import { formatPrice } from '@/shared/lib/format-price';

interface FeeBreakdownProps {
  subtotalCents: number;
  shippingCents: number;
  feeCents: number;
  totalCents: number;
}

export function FeeBreakdown({
  subtotalCents,
  shippingCents,
  feeCents,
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
        <span>Envío</span>
        <span className="font-medium text-[#0F1F1A]">
          {shippingCents === 0 ? 'Gratis' : formatPrice(shippingCents)}
        </span>
      </div>
      <div className="flex items-center justify-between text-xs text-[#6B7280]">
        <span>Comisión Wompi (1.5%)</span>
        <span className="font-medium text-[#0F1F1A]">
          {formatPrice(feeCents)}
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

export default FeeBreakdown;
