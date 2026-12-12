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
    category: string;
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
    <div className="w-full">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 justify-items-center w-full">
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
