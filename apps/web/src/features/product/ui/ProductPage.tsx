/**
 * ProductPage - lean orchestrator for the product listing page.
 * Renders a centered grid of ProductCard components.
 * Data access via useProductList hook.
 * Wrapped by Layout (sticky Header + Footer).
 */
import { useMemo } from 'react';
import { useDispatch } from 'react-redux';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { addItem } from '@/features/cart/cartSlice';
import { useProductList } from '@/features/product/hooks/useProductList';
import { enrichProduct } from '@/features/product/domain/product';
import { ProductGrid } from '@/features/product/components/ProductGrid';
import { ProductGridSkeleton } from './ProductGridSkeleton';

export function ProductPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { data: productsRaw, isLoading, error: productsError } = useProductList();
  const products = useMemo(
    () => (Array.isArray(productsRaw) ? productsRaw : []),
    [productsRaw],
  );
  const enriched = products.map(enrichProduct);
  const productsById = useMemo(
    () => new Map(enriched.map((p) => [p.id, p])),
    [enriched],
  );

  const [searchParams] = useSearchParams();
  const cat = searchParams.get('cat');
  const filteredProducts = cat
    ? enriched.filter((p) =>
        p.category.toLowerCase().includes(cat.toLowerCase()),
      )
    : enriched;
  const displayProducts =
    filteredProducts.length > 0 ? filteredProducts : enriched;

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
    <div className="app w-full min-h-screen bg-[#F5F5F5]">
      <div className="w-full max-w-[1440px] mx-auto px-6 pt-6">
        <h1 className="text-2xl font-bold text-[#0F1F1A] mb-6">
          Nuevos en WARA
        </h1>
        <ProductGrid
          products={displayProducts.map((product) => ({
            id: product.id,
            name: product.name,
            description: product.description,
            price: String(product.priceCents),
            currency: product.currency,
            stock: product.stock,
            imageUrl: product.imageUrl,
            category: product.category,
          }))}
          onAddToCart={(productId, quantity) => {
            const product = productsById.get(productId);
            if (!product) return;
            dispatch(addItem({
              productId: product.id,
              name: product.name,
              priceCents: product.priceCents,
              currency: product.currency,
              imageUrl: product.imageUrl,
              stock: product.stock,
              quantity,
            }));
            navigate('/cart');
          }}
        />
      </div>
    </div>
  );
}

export default ProductPage;
