/**
 * ProductGrid - presentational product grid (mobile view).
 * Pure: same props => same output.
 */

import { ProductCard } from './ProductCard.js';

interface ProductGridProps {
  products: Array<{
    id: string;
    name: string;
    description: string;
    priceCents: number;
    currency: string;
    stock: number;
    variants: Array<{ id: string; name: string; priceCents: number; stock: number }>;
    deliveryEstimate: string;
    returnPolicy: string;
  }>;
  onSelect: (product: ProductGridProps['products'][number]) => void;
}

export function ProductGrid({ products, onSelect }: ProductGridProps) {
  return (
    <div className="flex flex-col gap-6">
      {products.map((p) => (
        <ProductCard key={p.id} product={p as any} onSelect={onSelect} />
      ))}
    </div>
  );
}

export default ProductGrid;
