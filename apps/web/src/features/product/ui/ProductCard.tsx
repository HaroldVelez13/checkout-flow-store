/**
 * ProductCard - professional minimal stack (Apple / Nike / Zara style).
 * Pure presentational: no data fetching.
 *
 * Root: group relative flex flex-col w-full max-w-[320px] h-[440px]
 * rounded-xl bg-white border border-[#E5E7EB] shadow-[0_2px_8px_rgba(0,0,0,0.04)]
 * hover:shadow-[0_8px_24px_rgba(0,0,0,0.08)] hover:-translate-y-1
 * transition-all duration-300 overflow-hidden.
 * Media: relative w-full h-[264px] (60% of card) bg-[#F8F9F8] overflow-hidden rounded-t-xl,
 * image object-cover group-hover:scale-105.
 * Badge: EN STOCK pill top-left bg-white/90 backdrop-blur-md.
 * Body: p-5 flex flex-col flex-1 gap-2,
 * title 2 lines line-clamp-2 + price same row, desc line-clamp-1,
 * button mt-auto h-11 w-full rounded-full INSIDE p-5.
 * No var/let, only const.
 */

import { formatPrice } from '@/shared/lib/format-price';
import { ShoppingBag, Check } from 'lucide-react';
import { useState } from 'react';
import { cn } from '@/shared/lib/utils';
import { useToast } from '@/components/ui/Toast';

interface ProductCardProps {
  product: {
    id: string;
    name: string;
    description: string;
    price: string;
    currency: string;
    stock: number;
    imageUrl: string;
    image?: string;
  };
  onAddToCart: (
    productId: string,
    quantity: number,
    priceCents: number,
    currency: string,
  ) => void;
}

const CARD =
  'group relative flex flex-col w-full max-w-[320px] h-[440px] rounded-xl bg-white border border-[#E5E7EB] shadow-[0_2px_8px_rgba(0,0,0,0.04)] hover:shadow-[0_8px_24px_rgba(0,0,0,0.08)] hover:-translate-y-1 transition-all duration-300 overflow-hidden';

export function ProductCard({ product, onAddToCart }: ProductCardProps) {
  const { toast } = useToast();
  const priceCents =
    typeof product.price === 'string' ? parseInt(product.price, 10) : product.price;
  const [added, setAdded] = useState(false);

  const handleAddToCart = () => {
    if (product.stock <= 0) {
      toast({
        type: 'error',
        title: 'Sin stock',
        description: `${product.name} no está disponible`,
      });
      return;
    }
    setAdded(true);
    onAddToCart(product.id, 1, priceCents, product.currency);
    toast({
      type: 'success',
      title: '✓ Añadido al carrito',
      description: product.name,
      duration: 2500,
    });
    setTimeout(() => setAdded(false), 600);
  };

  return (
    <article
      className={cn(CARD, added && 'scale-95')}
      style={added ? { transform: 'scale(0.98)' } : undefined}
    >
      <div className="relative w-full h-[264px] bg-[#F8F9F8] overflow-hidden rounded-t-xl">
        <img
          src={product.imageUrl || '/logo-w-bag-512.png'}
          alt={product.name}
          title={product.name}
          loading="lazy"
          decoding="async"
          className="w-full h-full object-cover aspect-square"
          onError={(e) => {
            const t = e.currentTarget as HTMLImageElement;
            if (t.src !== location.origin + '/logo-w-bag-512.png') {
              t.src = '/logo-w-bag-512.png';
              t.onerror = null;
            }
          }}
        />
        <span
          className={
            product.stock > 0
              ? 'absolute top-3 left-3 bg-[#B8FF9F] text-[#0F1F1A] border border-[#0F1F1A]/5 shadow-sm font-semibold tracking-wide px-2.5 py-1 rounded-full'
              : 'absolute top-3 left-3 bg-[#F87171]/90 backdrop-blur-md text-white text-xs font-medium tracking-wide px-2.5 py-1 rounded-full'
          }
        >
          {product.stock > 0 ? `EN STOCK ${product.stock}` : 'AGOTADO'}
        </span>
      </div>
      <div className="p-5 flex flex-col flex-1 gap-2">
        <div className="flex items-start justify-between gap-3">
          <h3
            className="text-base font-semibold text-[#0F1F1A] line-clamp-2 leading-[1.35] tracking-tight"
            title={product.name}
          >
            {product.name}
          </h3>
          <span className="text-base font-bold text-[#0F1F1A] shrink-0">
            {formatPrice(priceCents || 0)}
          </span>
        </div>
        <p className="text-sm text-[#6B7280] line-clamp-1 leading-snug">
          {product.description}
        </p>
        <div className="mt-auto pt-3">
          <button
            type="button"
            onClick={handleAddToCart}
            disabled={product.stock <= 0}
            className="w-full h-11 rounded-full bg-[#0F1F1A] text-white text-sm font-medium flex items-center justify-center gap-2 px-4 hover:bg-black transition-colors disabled:bg-[#E5E7EB] disabled:text-[#9CA3AF] disabled:cursor-not-allowed"
          >
            {added ? (
              <Check className="w-4 h-4" />
            ) : (
              <ShoppingBag className="w-4 h-4" />
            )}
            {product.stock <= 0 ? 'Sin stock' : added ? 'Añadido ✓' : 'Agregar al carrito'}
          </button>
        </div>
      </div>
    </article>
  );
}

export default ProductCard;
