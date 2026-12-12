/**
 * ProductCard - clean product card (MD3), ratio 1/1, Spanish labels.
 * Pure presentational: no data fetching.
 *
 * Root: w-full max-w-[360px] h-[420px] flex flex-col rounded-xl bg-white
 * border border-[#E5E7EB] shadow-sm hover:shadow-md NO overflow-hidden.
 * Media: relative overflow-hidden w-full h-[252px] bg-[#F5F5F5] rounded-t-xl,
 * image object-cover group-hover:scale-110 duration-500.
 * Badge: EN STOCK pill top-right bg-[#B8FF9F] text-[#0F1F1A].
 * Content: p-4 flex flex-col gap-2 flex-1, title line-clamp-2, desc line-clamp-1,
 * price + button h-12 w-full rounded-full INSIDE p-4.
 * No var/let, only const.
 */

import { formatPrice } from '@/shared/lib/format-price';
import { ShoppingBag } from 'lucide-react';

interface ProductCardProps {
  product: {
    id: string;
    name: string;
    description: string;
    price: string;
    currency: string;
    stock: number;
    imageUrl: string;
  };
  onAddToCart: (
    productId: string,
    quantity: number,
    priceCents: number,
    currency: string,
  ) => void;
}

const CARD =
  'w-full max-w-[320px] h-[420px] flex flex-col rounded-xl bg-white border border-[#E5E7EB] shadow-sm hover:shadow-md';

export function ProductCard({ product, onAddToCart }: ProductCardProps) {
  const priceCents =
    typeof product.price === 'string' ? parseInt(product.price, 10) : product.price;

  const handleAddToCart = () => {
    onAddToCart(product.id, 1, priceCents, product.currency);
  };

  return (
    <div className={CARD}>
      <div className="relative">
        <div
          className="relative overflow-hidden w-full h-[252px] bg-[#F5F5F5] rounded-t-xl"
        >
          <img
            src={product.imageUrl || '/logo-w-bag-512.png'}
            alt={product.name}
            title={product.name}
            loading="lazy"
            decoding="async"
            className="w-full h-full object-cover object-center transform transition-transform duration-500 ease-in-out hover:scale-110"
            onError={(e) => {
              (e.currentTarget as HTMLImageElement).src = '/logo-w-bag-512.png';
            }}
          />
        </div>
        <span
          className={
            product.stock > 0
              ? 'absolute top-2 right-2 bg-[#B8FF9F] text-[#0F1F1A] text-xs px-2 py-1 rounded-full'
              : 'absolute top-2 right-2 bg-[#F87171] text-white text-xs px-2 py-1 rounded-full'
          }
        >
          {product.stock > 0 ? 'EN STOCK' : 'AGOTADO'}
        </span>
      </div>
      <div className="p-4 flex flex-col gap-2 flex-1 pb-6">
        <h3 className="text-base font-semibold text-[#0F1F1A] line-clamp-2 leading-tight" title={product.name}>
          {product.name}
        </h3>
        <p className="text-sm text-[#6B7280] line-clamp-1 leading-snug">{product.description}</p>
        <span className="text-base font-bold text-[#0F1F1A] mt-1">
          {formatPrice(priceCents || 0)}
        </span>
        <button
          type="button"
          onClick={handleAddToCart}
          className="mt-4 mx-4 mb-4 w-[calc(100%-32px)] h-11 rounded-full bg-[#0F1F1A] text-white text-sm font-medium flex items-center justify-center gap-2 px-3 hover:bg-black transition-colors"
        >
          <ShoppingBag className="w-4 h-4" />
          Agregar al carrito
        </button>
      </div>
    </div>
  );
}

export default ProductCard;
