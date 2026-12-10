/**
 * FeeBreakdown - presentational fee breakdown display.
 * Pure: same props => same output.
 */

import { formatMoneyCents } from '@/features/checkout/domain/fees.js';

interface FeeBreakdownProps {
  productAmountCents: number;
  baseFeeCents: number;
  deliveryFeeCents: number;
  totalCents: number;
  isFreeDelivery: boolean;
  deliveryCityName: string;
}

export function FeeBreakdown({
  productAmountCents,
  baseFeeCents,
  deliveryFeeCents,
  totalCents,
  isFreeDelivery,
  deliveryCityName,
}: FeeBreakdownProps) {
  return (
    <div className="space-y-3 pt-2 border-t border-md-outlineVariant">
      <div className="flex items-center justify-between text-sm">
        <span className="text-md-onSurfaceVariant">Product amount</span>
        <span className="font-medium text-md-onSurface">
          {formatMoneyCents(productAmountCents)}
        </span>
      </div>
      <div className="flex items-center justify-between text-sm">
        <span className="text-md-onSurfaceVariant">Base fee (always)</span>
        <span className="font-medium text-md-onSurface">
          {formatMoneyCents(baseFeeCents)}
        </span>
      </div>
      <div className="flex items-center justify-between text-sm">
        <span className="text-md-onSurfaceVariant">
          Delivery fee{isFreeDelivery ? ' (free)' : ` (${deliveryCityName})`}
        </span>
        <span className="font-medium text-md-onSurface">
          {deliveryFeeCents === 0 ? 'Free' : formatMoneyCents(deliveryFeeCents)}
        </span>
      </div>
      <div className="flex items-center justify-between pt-3 border-t border-md-outline">
        <span className="text-sm font-bold text-md-onSurface">Total</span>
        <span className="text-lg font-bold text-md-onPrimary">{totalCents}</span>
      </div>
    </div>
  );
}

export default FeeBreakdown;
