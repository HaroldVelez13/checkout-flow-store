/**
 * FeeBreakdown - desglose de cargos del pedido (Wompi 1.5%).
 * Pure: same props => same output. All amounts in cents.
 */

import { formatPrice } from '@/shared/lib/format-price.js';
import { cn } from '@/shared/lib/utils.js';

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
    <div className="space-y-2">
      <div className="flex items-center justify-between text-sm text-[#6B7280]">
        <span>Subtotal</span>
        <span>{formatPrice(subtotalCents)}</span>
      </div>
      <div className="flex items-center justify-between text-sm text-[#6B7280]">
        <span>Envío</span>
        <span>
          {shippingCents === 0 ? 'Gratis' : formatPrice(shippingCents)}
        </span>
      </div>
      <div className="flex items-center justify-between text-sm text-[#6B7280]">
        <span>Comisión Wompi 1.5%</span>
        <span>{formatPrice(feeCents)}</span>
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
