/**
 * ProductPage - lean orchestrator for the product listing page.
 * Renders a centered grid of ProductCard components.
 * Data access via useProductList hook.
 * Wrapped by Layout (sticky Header + Footer).
 */
import { useMemo } from 'react';
import { useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { addItem } from '@/features/cart/cartSlice.js';
import { setScreen } from '@/slices/uiSlice.js';
import { useProductList } from '@/features/product/hooks/useProductList.js';
import { enrichProduct } from '@/features/product/domain/product.js';
import { ProductCard } from '@/features/product/ui/ProductCard.js';
import { ProductGridSkeleton } from './ProductGridSkeleton.js';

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
          <h2 className="text-xl font-medium text-[#0F1F1A] mb-2">Error loading products</h2>
          <p className="text-[#6B7280] mb-4">{productsError.message}</p>
          <button
            onClick={() => window.location.reload()}
            className="px-4 py-2 bg-[#0F1F1A] text-white rounded text-sm"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return <ProductGridSkeleton />;
  }

  if (products.length === 0) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-4 border-2 border-[#E5E7EB] rounded-2xl bg-[#F9FAFB]">
        <div className="text-center">
          <h2 className="text-xl font-medium text-[#0F1F1A] mb-2">No products available</h2>
          <p className="text-[#6B7280] mb-4">
            The product catalog is empty. Please check the seeder or API.
          </p>
          <button
            onClick={() => window.location.reload()}
            className="px-4 py-2 bg-[#0F1F1A] text-white rounded text-sm"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="app min-h-screen bg-[#F9FAFB]">
      <div className="max-w-[1280px] mx-auto px-6 py-8">
        <h1 className="text-2xl font-bold text-[#0F1F1A] mb-6">
          Nuevos en WARA
        </h1>
        <div className="grid grid-cols-1 sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 gap-y-8 justify-items-center min-h-[700px]">
          {enriched.map((product) => (
            <ProductCard
              key={product.id}
              product={{
                id: product.id,
                name: product.name,
                description: product.description,
                price: String(product.priceCents),
                currency: product.currency,
                stock: product.stock,
                imageUrl: product.imageUrl,
              }}
              onAddToCart={(productId, quantity, priceCents, currency) => {
                dispatch(addItem({
                  productId: product.id,
                  name: product.name,
                  priceCents: product.priceCents,
                  currency: product.currency,
                  imageUrl: product.imageUrl,
                  stock: product.stock,
                  quantity,
                }));
                dispatch(setScreen('cardDelivery'));
                onAddToCart(productId, quantity, priceCents, currency);
                navigate('/card-delivery');
              }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

export default ProductPage;
