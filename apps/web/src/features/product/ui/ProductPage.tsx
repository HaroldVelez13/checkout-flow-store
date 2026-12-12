/**
 * ProductPage - lean orchestrator for the product listing page.
 * Renders a centered grid of ProductCard components with pagination, search
 * and category filters. Data access via useProductList hook.
 * Wrapped by Layout (sticky Header + Footer).
 */
import { useMemo, useState } from 'react';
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

  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');

  const [searchParams] = useSearchParams();
  const cat = searchParams.get('cat') ?? '';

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

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearch(e.target.value);
    setPage(1);
  };

  const handlePageChange = (p: number) => {
    setPage(p);
  };

  const filteredProducts = cat
    ? enriched.filter((p) =>
        p.category.toLowerCase().includes(cat.toLowerCase()),
      )
    : enriched;
  const displayProducts =
    filteredProducts.length > 0 ? filteredProducts : enriched;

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
        <div className="flex flex-col lg:flex-row gap-4 items-end mb-6">
          <div className="relative w-full lg:w-[400px]">
            <input
              type="search"
              placeholder="Buscar productos…"
              value={search}
              onChange={handleSearchChange}
              className="w-full px-4 py-3 pl-10 pr-4 rounded-full bg-white border border-[#E5E7EB] text-[#0F1F1A] focus:ring-2 focus:ring-[#B8FF9F] focus:border-transparent outline-none transition-all"
            />
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[#6B7280] text-sm">
              🔍
            </span>
          </div>
          <div className="flex gap-2">
            {['ropa', 'accesorios', 'hogar', 'ofertas'].map((c) => (
              <button
                key={c}
                onClick={() => {
                  setPage(1);
                  const params = new URLSearchParams(searchParams);
                  params.set('cat', c);
                  navigate(`?${params.toString()}`);
                }}
                className={`px-5 py-2 rounded-full text-sm font-medium transition-colors ${
                  cat === c
                    ? 'bg-[#0F1F1A] text-white'
                    : 'bg-white text-[#0F1F1A] border border-[#E5E7EB] hover:bg-[#F5F5F5]'
                }`}
              >
                {c.charAt(0).toUpperCase() + c.slice(1)}
              </button>
            ))}
          </div>
        </div>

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
