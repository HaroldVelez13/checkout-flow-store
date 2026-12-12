/**
 * ProductPage - lean orchestrator for the product listing page.
 * Renders a centered grid of ProductCard components with pagination.
 * Search (?)search=) and category (?cat=) filters live exclusively in Header
 * and are read here from the URL; no filter state is duplicated.
 * Wrapped by Layout (sticky Header + Footer).
 */
import { useMemo } from 'react';
import { useDispatch } from 'react-redux';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { addItem } from '@/features/cart/cartSlice';
import { useProductList } from '@/features/product/hooks/useProductList';
import { enrichProduct } from '@/features/product/domain/product';
import { ProductGrid } from '@/features/product/components/ProductGrid';
import { Pagination } from '@/features/product/components/Pagination';
import { ProductGridSkeleton } from './ProductGridSkeleton';

export function ProductPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  // Filters + page are single-sourced in the URL (Header writes search/cat).
  const search = searchParams.get('search') ?? '';
  const cat = searchParams.get('cat') ?? '';
  const page = Number(searchParams.get('page') || '1');

  const {
    data: result,
    isLoading,
    error: productsError,
    refetch,
  } = useProductList({
    page,
    limit: 12,
    cat: cat || undefined,
    search: search || undefined,
  });

  const products: any[] = useMemo(
    () => (result ? result.products : []),
    [result],
  );
  const meta = result?.meta;
  const enriched = products.map(enrichProduct);
  const productsById = useMemo(
    () => new Map(enriched.map((p) => [p.id, p])),
    [enriched],
  );

  const handlePageChange = (p: number) => {
    const params = new URLSearchParams(searchParams);
    params.set('page', String(p));
    navigate(`?${params.toString()}`, { replace: true });
  };

  if (import.meta.env?.DEV) {
    console.debug('[ProductPage] products:', products, 'count:', products.length);
  }

  if (productsError) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-4">
        <div className="text-center">
          <h2 className="text-xl font-medium text-[#0F1F1A] mb-2">Error loading products</h2>
          <p className="text-[#6B7280] mb-4">{productsError.message}</p>
          <button
            onClick={() => refetch()}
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

  if (!isLoading && products.length === 0 && meta?.total === 0) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-4 border-2 border-[#E5E7EB] rounded-2xl bg-[#F9FAFB]">
        <div className="text-center">
          <h2 className="text-xl font-medium text-[#0F1F1A] mb-2">No products available</h2>
          <p className="text-[#6B7280] mb-4">
            The product catalog is empty. Please check the seeder or API.
          </p>
          <button
            onClick={() => refetch()}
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
        <ProductGrid
          products={enriched.map((product) => ({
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
          }}
        />

        {meta && meta.pages > 1 && (
          <Pagination
            page={meta.page}
            pages={meta.pages}
            total={meta.total}
            onPageChange={handlePageChange}
          />
        )}
      </div>
    </div>
  );
}

export default ProductPage;
