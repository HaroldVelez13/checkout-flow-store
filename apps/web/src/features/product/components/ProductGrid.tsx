/**
 * ProductGrid - presentational product grid centered 4/3/2/1.
 * Pure: same props => same output.
 */

import { ProductCard } from '../ui/ProductCard';

interface ProductGridProps {
  products: Array<{
    id: string;
    name: string;
    description: string;
    price: string;
    currency: string;
    stock: number;
    imageUrl: string;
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
    <div className="max-w-[1440px] mx-auto px-6">
      <div
        className="grid w-full max-w-7xl mx-auto px-6 grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 justify-items-center [grid-template-columns:repeat(auto-fill,minmax(16rem,1fr))]"
      >
        {products.map((p) => (
          <ProductCard
            key={p.id}
            product={p}
            onAddToCart={onAddToCart}
          />
        ))}
      </div>
    </div>
  );
}

export default ProductGrid;
