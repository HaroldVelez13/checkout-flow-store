/**
 * ProductPage - lean orchestrator for the product listing page.
 * Renders a grid of ProductCard components.
 * Data access via useProductList hook.
 */

import { useMemo } from 'react';
import { useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { addToCart } from '@/slices/cartSlice.js';
import { setScreen } from '@/slices/uiSlice.js';
import { useProductList } from '@/features/product/hooks/useProductList.js';
import { enrichProduct } from '@/features/product/domain/product.js';
import { ProductCard } from '@/features/product/components/ProductCard.js';
import { ProductSkeleton } from '@/features/product/components/ProductSkeleton.js';

interface ProductPageProps {
  onAddToCart: (
    productId: string,
    quantity: number,
    totalAmount: number,
    currency: string,
  ) => void;
}

export function ProductPage({ onAddToCart }: ProductPageProps) {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { data: productsRaw, isLoading, error: productsError } = useProductList();
  const products = useMemo(
    () => (Array.isArray(productsRaw) ? productsRaw : []),
    [productsRaw],
  );
  const enriched = products.map(enrichProduct);

  if (import.meta.env?.DEV) {
    console.debug('[ProductPage] productsRaw:', productsRaw, 'count:', products.length);
  }

  if (productsError) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-4">
        <div className="text-center">
          <h2 className="text-xl font-medium text-md-onSurface mb-2">Error loading products</h2>
          <p className="text-md-onSurfaceVariant mb-4">{productsError.message}</p>
          <button onClick={() => window.location.reload()} className="btn-primary">
            Retry
          </button>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return <ProductSkeleton />;
  }

  if (products.length === 0) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-4 border-2 border-md-outline rounded-2xl bg-wompi-bg">
        <div className="text-center">
          <h2 className="text-xl font-medium text-md-onSurface mb-2">No products available</h2>
          <p className="text-md-onSurfaceVariant mb-4">
            The product catalog is empty. Please check the seeder or API.
          </p>
          <button onClick={() => window.location.reload()} className="btn-primary">
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="app min-h-screen bg-wompi-bg">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 min-h-[600px] border border-dashed p-4 mx-4 md:mx-auto max-w-[1200px]">
        {enriched.map((product) => (
          <ProductCard
            key={product.id}
            product={product}
            onSelect={(p, v) => {
              dispatch(addToCart({ productId: p.id, quantity: 1 }));
              dispatch(setScreen('cardDelivery'));
              onAddToCart(p.id, 1, v.priceCents, p.currency);
              navigate('/card-delivery');
            }}
          />
        ))}
      </div>
      <div className="mt-8 flex justify-center">
        <button
          onClick={() => navigate('/card-delivery')}
          className="btn-primary w-full max-w-md min-h-[56px]"
        >
          Proceed to Checkout
        </button>
      </div>
    </div>
  );
}

export default ProductPage;
