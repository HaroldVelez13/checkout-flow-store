/**
 * ProductPage - lean orchestrator for the product listing page.
 * Composes presentational components; data access via useProductList hook.
 * App-level loader handled by App.tsx via useAppBootstrap.
 */

import React, { useMemo, useState } from 'react';
import { useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { addToCart } from '@/slices/cartSlice.js';
import { setScreen } from '@/slices/uiSlice.js';
import { useProductList } from '@/features/product/hooks/useProductList.js';
import { enrichProduct, isOutOfStock } from '@/features/product/domain/product.js';
import { StockBadge } from '@/features/product/components/StockBadge.js';
import { ProductSkeleton } from '@/features/product/components/ProductSkeleton.js';

interface ProductPageProps {
  onAddToCart: (
    productId: string,
    quantity: number,
    totalAmount: number,
    currency: string,
  ) => void;
}

/**
 * Simple error boundary to catch render errors in the product tree
 * and show a fallback UI instead of a blank page.
 */
class ProductErrorBoundary extends React.Component<
  { fallback: React.ReactNode; children?: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { fallback: React.ReactNode; children?: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): { hasError: boolean } {
    return { hasError: true };
  }

  render(): React.ReactNode {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children ?? null;
  }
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
    <ProductErrorBoundary fallback={
      <div className="min-h-screen flex flex-col items-center justify-center p-4">
        <div className="text-center">
          <h2 className="text-xl font-medium text-md-onSurface mb-2">Something went wrong</h2>
          <p className="text-md-onSurfaceVariant mb-4">Unable to render product details.</p>
          <button onClick={() => window.location.reload()} className="btn-primary">
            Retry
          </button>
        </div>
      </div>
    }>
      <ProductView
        products={enriched}
        onAddToCart={onAddToCart}
        dispatch={dispatch}
        navigate={navigate}
      />
    </ProductErrorBoundary>
  );
}

function ProductView({
  products,
  onAddToCart,
  dispatch,
  navigate,
}: {
  products: ReturnType<typeof enrichProduct>[];
  onAddToCart: ProductPageProps['onAddToCart'];
  dispatch: ReturnType<typeof useDispatch>;
  navigate: ReturnType<typeof useNavigate>;
}) {
  const [selectedVariantId, setSelectedVariantId] = useState<string | null>(null);
  const [quantity, setQuantity] = useState(1);

  const selectedProduct = products[0] ?? null;
  const selectedVariant =
    selectedProduct?.variants.find(
      (v) => v.id === (selectedVariantId ?? selectedProduct?.variants[0]?.id ?? ''),
    ) ?? null;

  if (!selectedProduct || !selectedVariant) return null;

  const outOfStock = isOutOfStock(selectedVariant.stock);
  const maxQuantity = Math.min(selectedVariant.stock, 10);
  const canAdd = !outOfStock && quantity > 0 && quantity <= maxQuantity;
  const totalAmount = selectedVariant.priceCents * quantity;

  const handleSelectVariant = (variantId: string) => {
    setSelectedVariantId(variantId);
    setQuantity(1);
  };

  const handleIncreaseQty = () => {
    if (quantity < maxQuantity) setQuantity((q) => q + 1);
  };

  const handleDecreaseQty = () => {
    if (quantity > 1) setQuantity((q) => q - 1);
  };

  const handleAddToCart = () => {
    if (!selectedProduct || !selectedVariant || !canAdd) return;
    dispatch(addToCart({ productId: selectedProduct.id, quantity }));
    dispatch(setScreen('cardDelivery'));
    onAddToCart(selectedProduct.id, quantity, totalAmount, selectedProduct.currency);
    navigate('/card-delivery');
  };

  return (
    <div className="app min-h-screen bg-wompi-bg">
      <div className="hidden lg:flex lg:flex-row lg:items-start lg:gap-12 max-w-[1100px] mx-auto">
        <div className="w-1/2">
          <div className="relative aspect-[4/5] rounded-xl bg-md-surfaceContainer overflow-hidden border border-md-outline">
            {selectedProduct.images.map((img) => (
              <img
                key={img.url}
                src={img.url}
                alt={img.alt}
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
                srcSet={`${img.url} 480w, ${img.url} 800w`}
                sizes="(max-width: 600px) 100vw, 50vw"
              />
            ))}
          </div>
        </div>

        <div className="w-1/2 flex flex-col gap-6">
          <div>
            <h1 className="text-3xl font-bold text-md-onSurface mb-2">{selectedProduct.name}</h1>
            <p className="text-md-onSurfaceVariant leading-relaxed mb-6">{selectedProduct.description}</p>
          </div>
          <div className="flex items-baseline gap-4">
            <span className="text-2xl font-bold text-md-onPrimary">
              {new Intl.NumberFormat('es-CO', {
                style: 'currency',
                currency: selectedProduct.currency,
              }).format(selectedVariant.priceCents / 100)}
            </span>
            <StockBadge stock={selectedVariant.stock} />
          </div>
          <div className="space-y-3">
            <p className="text-sm font-medium text-md-onSurfaceVariant">Choose color</p>
            <div className="flex gap-3 flex-wrap">
              {selectedProduct.variants.map((v) => {
                const isSelected = selectedVariantId === v.id;
                const vOut = v.stock <= 0;
                return (
                  <button
                    key={v.id}
                    onClick={() => handleSelectVariant(v.id)}
                    disabled={vOut}
                    className={`w-[120px] justify-between text-sm border rounded-lg px-3 py-2 text-sm ${isSelected ? 'bg-md-primary text-white' : 'border-md-outline text-md-onSurface'}`}
                  >
                    {v.name}
                    {vOut && <span className="text-xs">Out</span>}
                  </button>
                );
              })}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={handleDecreaseQty} disabled={quantity <= 1 || outOfStock} className="btn-secondary">
              −
            </button>
            <span className="w-8 text-center font-medium text-md-onSurface">{quantity}</span>
            <button onClick={handleIncreaseQty} disabled={quantity >= maxQuantity || outOfStock} className="btn-secondary">
              +
            </button>
          </div>
          <div className="mt-auto pt-8 border-t border-md-outline">
            <button onClick={handleAddToCart} disabled={!canAdd} className="btn-primary w-full min-h-[56px]">
              {outOfStock ? 'Out of Stock' : `Pay • ${new Intl.NumberFormat('es-CO', { style: 'currency', currency: selectedProduct.currency }).format(totalAmount / 100)}`}
            </button>
          </div>
        </div>
      </div>

      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-50 bg-md-surface border-t border-md-outline pt-2 pb-4">
        <div className="max-w-[840px] mx-auto px-4">
          <div className="flex items-baseline justify-between gap-4">
            <div>
              <span className="text-xs text-md-onSurfaceVariant block">
                {selectedVariant.name} x{quantity}
              </span>
              <span className="text-lg font-bold text-md-onPrimary">
                {new Intl.NumberFormat('es-CO', { style: 'currency', currency: selectedProduct.currency }).format(totalAmount / 100)}
              </span>
            </div>
            <button onClick={handleAddToCart} disabled={!canAdd} className="btn-primary w-full min-h-[56px]">
              {isOutOfStock(selectedVariant.stock) ? 'Out of Stock' : 'Pay'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ProductPage;
