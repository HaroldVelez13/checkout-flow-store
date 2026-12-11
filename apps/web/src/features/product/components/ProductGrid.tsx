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
    category: string;
    priceCents: number;
    currency: string;
    stock: number;
    imageUrl: string;
    variants: Array<{ id: string; name: string; priceCents: number; stock: number }>;
    deliveryEstimate: string;
    returnPolicy: string;
  }>;
  onAddToCart: (
    productId: string,
    quantity: number,
    priceCents: number,
    currency: string,
  ) => void;
}

export function ProductGrid({ products, onAddToCart }: ProductGridProps) {
  return (
    <div className="flex flex-col gap-6">
      {products.map((p) => (
        <ProductCard
          key={p.id}
          product={p as any}
          onAddToCart={onAddToCart}
        />
      ))}
    </div>
  );
}

export default ProductGrid;
