/**
 * StockBadge - stock status badge for cart items.
 * Pure: same props => same output.
 */

interface StockBadgeProps {
  stock: number;
}

export function StockBadge({ stock }: StockBadgeProps) {
  if (stock <= 0) {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#FEE2E2] text-[#B91C1C] text-[10px] font-bold uppercase tracking-tighter">
        AGOTADO
      </span>
    );
  }
  if (stock < 3) {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#FEF3C7] text-[#92400E] text-[10px] font-bold uppercase tracking-tighter">
        Quedan {stock}
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#D1FAE5] text-[#15803D] text-[10px] font-bold uppercase tracking-tighter">
      EN STOCK
    </span>
  );
}

export default StockBadge;
