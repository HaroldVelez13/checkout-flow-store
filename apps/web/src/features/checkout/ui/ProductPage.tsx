import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { Star } from 'lucide-react';
import { useProducts } from '../hooks/useProducts.js';
import { addToCart } from '@/slices/cartSlice.js';
import { setScreen } from '@/slices/uiSlice.js';
import { Button } from '@/shared/ui/Button.js';
import { Icon } from '@/shared/ui/Icon.js';
import { Layout } from '@/shared/ui/Layout.js';
import { Card } from '@/shared/ui/Card.js';
import { Badge } from '@/shared/ui/Badge.js';

interface ProductImage {
  url: string;
  alt: string;
}

interface ProductVariant {
  id: string;
  name: string;
  priceCents: number;
  stock: number;
}

interface ProductReview {
  rating: number;
  text: string;
  author: string;
}

interface EnrichedProduct {
  id: string;
  name: string;
  description: string;
  priceCents: number;
  currency: string;
  stock: number;
  images: ProductImage[];
  variants: ProductVariant[];
  reviews: ProductReview[];
  deliveryEstimate: string;
  returnPolicy: string;
}

interface ProductPageProps {
  onAddToCart: (
    productId: string,
    quantity: number,
    totalAmount: number,
    currency: string,
  ) => void;
}

/**
 * Local product enrichment (image, description, variants, reviews, delivery).
 * Keyed by product id since the API returns only core fields.
 */
const PRODUCT_ENRICHMENT: Record<string, Omit<EnrichedProduct, 'id' | 'name' | 'priceCents' | 'currency' | 'stock'>> = {
  'prod-a': {
    description: 'Premium wireless headphones with noise cancellation and 30h battery life.',
    images: [
      { url: '/images/prod-a-1.jpg', alt: 'Premium wireless headphones front view' },
      { url: '/images/prod-a-2.jpg', alt: 'Premium wireless headphones side view' },
    ],
    variants: [
      { id: 'var-a-black', name: 'Black', priceCents: 500000, stock: 12 },
      { id: 'var-a-white', name: 'White', priceCents: 500000, stock: 8 },
      { id: 'var-a-blue', name: 'Blue', priceCents: 520000, stock: 2 },
    ],
    reviews: [
      { rating: 5, text: 'Excellent sound quality and comfort.', author: 'María G.' },
      { rating: 4, text: 'Great battery life, recommended.', author: 'Carlos R.' },
    ],
    deliveryEstimate: '2-3 business days',
    returnPolicy: '30-day free returns',
  },
  'prod-b': {
    description: 'Smart watch with heart rate monitoring, GPS, and water resistance.',
    images: [
      { url: '/images/prod-b-1.jpg', alt: 'Smart watch with black band' },
      { url: '/images/prod-b-2.jpg', alt: 'Smart watch with sport band' },
    ],
    variants: [
      { id: 'var-b-black', name: 'Black', priceCents: 1000000, stock: 5 },
      { id: 'var-b-silver', name: 'Silver', priceCents: 1000000, stock: 1 },
    ],
    reviews: [
      { rating: 5, text: 'Love the fitness tracking features.', author: 'Ana L.' },
      { rating: 5, text: 'Great value for the price.', author: 'Luis M.' },
    ],
    deliveryEstimate: '3-5 business days',
    returnPolicy: '30-day free returns',
  },
  'prod-c': {
    description: 'Portable Bluetooth speaker with 360° sound and IPX7 waterproof rating.',
    images: [
      { url: '/images/prod-c-1.jpg', alt: 'Portable Bluetooth speaker blue' },
      { url: '/images/prod-c-2.jpg', alt: 'Portable Bluetooth speaker black' },
    ],
    variants: [
      { id: 'var-c-blue', name: 'Blue', priceCents: 250000, stock: 0 },
      { id: 'var-c-black', name: 'Black', priceCents: 250000, stock: 15 },
    ],
    reviews: [
      { rating: 4, text: 'Good sound, compact size.', author: 'Elena P.' },
    ],
    deliveryEstimate: '2-4 business days',
    returnPolicy: '30-day free returns',
  },
};

function getEnrichedProduct(
  base: { id: string; name: string; price: string; currency: string; stock: number },
): EnrichedProduct {
  const enrichment = PRODUCT_ENRICHMENT[base.id] ?? {
    description: 'High-quality product.',
    images: [{ url: '/images/placeholder.jpg', alt: base.name }],
    variants: [
      { id: `var-${base.id}-default`, name: 'Default', priceCents: parseInt(base.price, 10), stock: base.stock },
    ],
    reviews: [],
    deliveryEstimate: '3-5 business days',
    returnPolicy: '30-day free returns',
  };

  return {
    id: base.id,
    name: base.name,
    description: enrichment.description,
    priceCents: parseInt(base.price, 10),
    currency: base.currency,
    stock: base.stock,
    images: enrichment.images,
    variants: enrichment.variants,
    reviews: enrichment.reviews,
    deliveryEstimate: enrichment.deliveryEstimate,
    returnPolicy: enrichment.returnPolicy,
  };
}

export function ProductPage({ onAddToCart }: ProductPageProps) {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { data: productsRaw, isLoading, error } = useProducts();
  const baseProducts: {
    id: string;
    name: string;
    price: string;
    currency: string;
    stock: number;
  }[] = productsRaw ?? [];

  const products: EnrichedProduct[] = baseProducts.map(getEnrichedProduct);

  const [selectedProductId, setSelectedProductId] = useState<string | null>(null);
  const [selectedVariantId, setSelectedVariantId] = useState<string | null>(null);
  const [quantity, setQuantity] = useState(1);

  const selectedProduct =
    products.find((p) => p.id === selectedProductId) ?? products[0] ?? null;
  const selectedVariant =
    selectedProduct?.variants.find(
      (v) => v.id === (selectedVariantId ?? selectedProduct?.variants[0]?.id ?? ''),
    ) ?? null;

  const isLoadingState = isLoading || !products.length;

  if (error) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-4">
        <div className="text-center">
          <h2 className="text-xl font-medium text-md-onSurface mb-2">Error loading products</h2>
          <p className="text-md-onSurfaceVariant mb-4">{error.message}</p>
          <Button
            onClick={() => window.location.reload()}
            icon="refresh"
            iconPosition="leading"
          >
            Retry
          </Button>
        </div>
      </div>
    );
  }

  if (isLoadingState) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-md-primary"></div>
      </div>
    );
  }

  const product = selectedProduct;
  const variant = selectedVariant;

  if (!product || !variant) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="text-center">
          <h2 className="text-xl font-medium text-md-onSurface mb-2">No products available</h2>
          <Button onClick={() => window.location.reload()}>Retry</Button>
        </div>
      </div>
    );
  }

  const inStock = variant ? variant.stock > 0 : false;
  const lowStock = variant ? variant.stock > 0 && variant.stock < 3 : false;
  const outOfStock = variant ? variant.stock <= 0 : false;
  const maxQuantity = variant ? Math.min(variant.stock, 10) : 0;
  const disabledQty = outOfStock || quantity >= maxQuantity;
  const canAdd = inStock && quantity > 0 && quantity <= maxQuantity;

  const totalAmount = variant ? variant.priceCents * quantity : 0;

  const handleSelectVariant = (variantId: string) => {
    setSelectedVariantId(variantId);
    setQuantity(1);
  };

  const handleIncreaseQty = () => {
    if (quantity < maxQuantity) setQuantity((q: number) => q + 1);
  };

  const handleDecreaseQty = () => {
    if (quantity > 1) setQuantity((q: number) => q - 1);
  };

  const handleAddToCart = () => {
    if (!product || !variant || !canAdd) return;
    dispatch(addToCart({ productId: product.id, quantity }));
    dispatch(setScreen('cardDelivery'));
    onAddToCart(product.id, quantity, totalAmount, product.currency);
    navigate('/card-delivery');
  };

  const averageRating =
    product.reviews.length > 0
      ? product.reviews.reduce((sum, r) => sum + r.rating, 0) / product.reviews.length
      : 0;

  const stars = Math.round(averageRating);

  const getStockBadge = () => {
    if (outOfStock) {
      return (
        <Badge variant="destructive" className="text-xs font-medium uppercase tracking-wider">
          Out of stock
        </Badge>
      );
    }
    if (lowStock) {
      return (
        <Badge variant="warning" className="text-xs font-medium uppercase tracking-wider">
          Only {variant!.stock} left
        </Badge>
      );
    }
    return (
      <Badge variant="success" className="text-xs font-medium uppercase tracking-wider">
        In stock
      </Badge>
    );
  };

  // Desktop: left-right split. Mobile: single column stack.
  return (
    <Layout>
      {/* Desktop hero split */}
      <div className="hidden lg:flex lg:flex-row lg:items-start lg:gap-12 max-w-[1100px] mx-auto">
        <div className="w-1/2">
          <div className="relative aspect-[4/5] rounded-xl bg-md-surfaceContainer overflow-hidden border border-md-outline">
            {product.images.map((img, _idx) => (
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
            <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
              <Icon name="zoom_in" size={32} className="text-md-onSurface/80" />
            </div>
          </div>
          <div className="flex gap-2 mt-4">
            {product.images.map((_, idx) => (
              <button
                key={idx}
                className="w-10 h-10 rounded-lg border border-md-outline bg-white hover:bg-md-surfaceContainer transition-colors"
              />
            ))}
          </div>
        </div>

        <div className="w-1/2 flex flex-col gap-6">
          <div>
            <Badge variant="outline" className="text-xs uppercase tracking-wider text-md-onSurfaceVariant">
              New arrival
            </Badge>
            <h1 className="text-3xl font-bold text-md-onSurface mb-2">{product.name}</h1>
            <p className="text-md-onSurfaceVariant leading-relaxed mb-6">{product.description}</p>
          </div>

          <div className="flex items-baseline gap-4">
            <span className="text-2xl font-bold text-md-onPrimary">{new Intl.NumberFormat('es-CO', {
              style: 'currency',
              currency: product.currency,
            }).format(product.priceCents / 100)}</span>
            {getStockBadge()}
          </div>

          {/* Variants as buttons */}
          <div className="space-y-3">
            <p className="text-sm font-medium text-md-onSurfaceVariant">Choose color</p>
            <div className="flex gap-3 flex-wrap">
              {product.variants.map((v) => {
                const isSelected = selectedVariantId === v.id;
                const vOut = v.stock <= 0;
                return (
                  <Button
                    key={v.id}
                    variant={isSelected ? 'filled' : 'outlined'}
                    size="sm"
                    onClick={() => handleSelectVariant(v.id)}
                    disabled={vOut}
                    className={cn(
                      'w-[120px] justify-between text-sm',
                      vOut ? 'opacity-50' : '',
                    )}
                  >
                    {v.name}
                    {vOut && <span className="text-xs">Out</span>}
                  </Button>
                );
              })}
            </div>
          </div>

          {/* Quantity selector */}
          <div className="space-y-2">
            <p className="text-sm font-medium text-md-onSurfaceVariant">Quantity</p>
            <div className="flex items-center gap-2">
              <Button
                variant="outlined"
                size="sm"
                onClick={handleDecreaseQty}
                disabled={quantity <= 1 || outOfStock}
                icon="remove"
              />
              <span className="w-8 text-center font-medium text-md-onSurface">
                {quantity}
              </span>
              <Button
                variant="outlined"
                size="sm"
                onClick={handleIncreaseQty}
                disabled={disabledQty}
                icon="add"
              />
            </div>
            {lowStock && (
              <p className="text-xs text-orange-600 font-medium">
                Only {variant!.stock} left in stock
              </p>
            )}
          </div>

          {/* Social proof */}
          <div className="flex items-center gap-3 text-xs text-md-onSurfaceVariant">
            {[1, 2, 3, 4, 5].map((star) => (
              <Star
                key={star}
                size={14}
                className={cn(
                  star <= stars ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300',
                )}
              />
            ))}
            <span> ({product.reviews.length}) {averageRating.toFixed(1)}</span>
            <span className="hidden sm:inline mx-2">•</span>
            <span>{product.deliveryEstimate} delivery</span>
            <span className="hidden sm:inline mx-2">•</span>
            <span>{product.returnPolicy}</span>
          </div>

          <div className="mt-auto pt-8 border-t border-md-outline">
            <Button
              className="w-full min-h-[56px]"
              onClick={handleAddToCart}
              disabled={!canAdd}
              icon="lock"
              iconPosition="leading"
            >
              {outOfStock ? 'Out of Stock' : `Pay with credit card • ${new Intl.NumberFormat('es-CO', {
                style: 'currency',
                currency: product.currency,
              }).format(totalAmount / 100)}`}
            </Button>
          </div>
        </div>
      </div>

      {/* Mobile sticky bar + single column stack below desktop split */}
      <div className="lg:hidden max-w-[840px] mx-auto">
        <div className="flex flex-col gap-6">
          {products.map((p) => (
            <Card key={p.id} padding="md" className="border-md-outline">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-lg font-bold text-md-onSurface">{p.name}</h3>
                  <p className="text-sm text-md-onSurfaceVariant">{p.description}</p>
                </div>
                <div className="text-right">
                  <span className="block text-lg font-bold text-md-onPrimary">
                    {new Intl.NumberFormat('es-CO', {
                      style: 'currency',
                      currency: p.currency,
                    }).format(p.priceCents / 100)}
                  </span>
                  {getProductStockBadge(p.stock)}
                </div>
              </div>
              <div className="grid grid-cols-3 gap-2 mb-4">
                {p.variants.map((v) => (
                  <Button
                    key={v.id}
                    variant="outlined"
                    size="sm"
                    onClick={() => {
                      setSelectedProductId(p.id);
                      setSelectedVariantId(v.id);
                      setQuantity(1);
                    }}
                    disabled={v.stock <= 0}
                    className="w-full text-xs justify-center"
                  >
                    {v.name}
                    {v.stock <= 0 && <span className="text-[10px] block">Out</span>}
                  </Button>
                ))}
              </div>
              <div className="flex items-baseline gap-2">
                <Badge variant="outline" className="text-[10px] uppercase tracking-wider text-md-onSurfaceVariant">
                  {p.deliveryEstimate}
                </Badge>
                <Badge variant="outline" className="text-[10px] uppercase tracking-wider text-md-onSurfaceVariant">
                  {p.returnPolicy}
                </Badge>
              </div>
            </Card>
          ))}
        </div>
      </div>

      {/* Mobile sticky add-to-cart bar */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-50 bg-md-surface border-t border-md-outline pt-2 pb-4">
        <div className="max-w-[840px] mx-auto px-4">
          {product && variant && (
            <div className="flex items-baseline justify-between gap-4">
              <div>
                <span className="text-xs text-md-onSurfaceVariant block">
                  {variant.name} x{quantity}
                </span>
                <span className="text-lg font-bold text-md-onPrimary">
                  {new Intl.NumberFormat('es-CO', {
                    style: 'currency',
                    currency: product.currency,
                  }).format(totalAmount / 100)}
                </span>
              </div>
              <Button
                className="w-full min-h-[56px]"
                onClick={handleAddToCart}
                disabled={!canAdd}
                icon="lock"
                iconPosition="leading"
              >
                {outOfStock ? 'Out of Stock' : 'Pay with credit card'}
              </Button>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}

function cn(...classes: (string | undefined | null | boolean)[]): string {
  return classes.filter(Boolean).join(' ');
}

function getProductStockBadge(stock: number) {
  if (stock <= 0) {
    return <span className="text-xs font-medium text-red-600">Out of stock</span>;
  }
  if (stock < 3) {
    return <span className="text-xs font-medium text-orange-600">Only {stock} left</span>;
  }
  return <span className="text-xs font-medium text-green-600">In stock</span>;
}
