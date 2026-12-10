/**
 * StockBadge - presentational stock status badge.
 * Pure: same props => same output.
 */

import { Badge } from '@/shared/ui/Badge.js';

interface StockBadgeProps {
  stock: number;
}

export function StockBadge({ stock }: StockBadgeProps) {
  if (stock <= 0) {
    return (
      <Badge variant="destructive" className="text-xs font-medium uppercase tracking-wider">
        Out of stock
      </Badge>
    );
  }
  if (stock < 3) {
    return (
      <Badge variant="warning" className="text-xs font-medium uppercase tracking-wider">
        Only {stock} left
      </Badge>
    );
  }
  return (
    <Badge variant="success" className="text-xs font-medium uppercase tracking-wider">
      In stock
    </Badge>
  );
}

export default StockBadge;
