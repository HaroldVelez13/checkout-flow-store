/**
 * ProductCard - presentational component for a single product card.
 * Pure: same props => same output. No data fetching.
 */

import { Button } from '@/shared/ui/Button.js';
import { Badge } from '@/shared/ui/Badge.js';
import { Card } from '@/shared/ui/Card.js';
import type { EnrichedProduct } from '@/features/product/domain/product.js';
import { StockBadge } from './StockBadge.js';

type ProductVariantType = {
  id: string;
  name: string;
  priceCents: number;
  stock: number;
};

interface ProductCardProps {
  product: EnrichedProduct;
  onSelect: (product: EnrichedProduct, variant: ProductVariantType) => void;
}

export function ProductCard({ product, onSelect }: ProductCardProps) {

  return (
    <Card padding="md" className="border-md-outline flex flex-col gap-4 animate-fade-in">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-lg font-bold text-md-onSurface">{product.name}</h3>
          <p className="text-sm text-md-onSurfaceVariant">{product.description}</p>
        </div>
        <div className="text-right">
          <span className="block text-lg font-bold text-md-onPrimary">
            {new Intl.NumberFormat('es-CO', {
              style: 'currency',
              currency: product.currency,
            }).format(product.priceCents / 100)}
          </span>
          <StockBadge stock={product.stock} />
        </div>
      </div>
      <div className="grid grid-cols-3 gap-2 mb-4">
        {product.variants.map((v) => (
          <Button
            key={v.id}
            variant="outlined"
            size="sm"
            onClick={() => onSelect(product, v)}
            disabled={v.stock <= 0}
            className="w-full text-xs justify-center"
          >
            {v.name}
            {v.stock <= 0 && <span className="text-[10px] block">Out</span>}
          </Button>
        ))}
      </div>
      <div className="flex items-baseline gap-2">
        <Badge variant="outline" className="text-[10px] uppercase tracking-wider text-md-onSurfaceVariant">
          {product.deliveryEstimate}
        </Badge>
        <Badge variant="outline" className="text-[10px] uppercase tracking-wider text-md-onSurfaceVariant">
          {product.returnPolicy}
        </Badge>
      </div>
    </Card>
  );
}

export default ProductCard;
