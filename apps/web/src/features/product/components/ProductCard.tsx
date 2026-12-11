/**
 * ProductCard - presentational product card (MD3).
 * Pure: same props => same output. No data fetching.
 *
 * Card: w-full max-w-[360px] h-[420px] flex flex-col, radius 12dp,
 * white bg, border, shadow-sm hover shadow-md, overflow hidden.
 * Media slot: aspect-square 1:1, imageUrl with fallback initial letter.
 * Content slot: title, description, price (COP), category badge.
 * Badge: single IN STOCK top-right absolute over image.
 * Actions: quantity stepper + Add to Cart button full width tonal purple.
 */
import { useState } from 'react';
import { Button } from '@/shared/ui/Button.js';
import { Card } from '@/shared/ui/Card.js';
import type { EnrichedProduct } from '@/features/product/domain/product.js';
import { formatPrice } from '@/shared/lib/format-price.js';
import { isInStock } from '@/features/product/domain/product.js';
import { cn } from '@/shared/lib/utils.js';

interface ProductCardProps {
  product: EnrichedProduct;
  onAddToCart: (
    productId: string,
    quantity: number,
    priceCents: number,
    currency: string,
  ) => void;
}

const CARD_W = 'w-full max-w-[360px]';
const CARD_H = 'h-[420px]';

export function ProductCard({ product, onAddToCart }: ProductCardProps) {
  const [quantity, setQuantity] = useState(1);
  const maxQty = Math.min(product.stock, 10);
  const inStock = isInStock(product.stock);
  const canAdd = inStock && quantity > 0 && quantity <= maxQty;

  const initials = product.name
    .split(' ')
    .map((w) => w[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  const handleDecrease = () => {
    if (quantity > 1) setQuantity((q) => q - 1);
  };

  const handleIncrease = () => {
    if (quantity < maxQty) setQuantity((q) => q + 1);
  };

  const handleAddToCart = () => {
    if (!canAdd) return;
    onAddToCart(product.id, quantity, product.priceCents, product.currency);
  };

  return (
    <Card
      padding="none"
      className={cn(
        `${CARD_W} ${CARD_H} flex flex-col overflow-hidden rounded-xl bg-white border border-[#E5E7EB] shadow-sm hover:shadow-md transition-shadow duration-200`,
      )}
    >
      {/* Media slot: aspect-square 1:1 */}
      <div className="relative w-full h-40 bg-[#F5F5F5] overflow-hidden">
        {product.imageUrl ? (
          <img
            src={product.imageUrl}
            alt={product.name}
            loading="lazy"
            decoding="async"
            className="w-full h-full object-cover object-center"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-[#F5F5F5] text-[#9CA3AF] text-2xl font-bold">
            {initials}
          </div>
        )}
        {/* IN STOCK badge top-right over image */}
        {inStock && (
          <span className="absolute top-2 right-2 z-10 inline-flex items-center gap-1 px-2 py-1 rounded-full bg-white text-[#15803D] text-xs font-bold uppercase tracking-tighter">
            IN STOCK
          </span>
        )}
      </div>

      {/* Content slot */}
      <div className="p-4 flex-1 flex flex-col gap-2">
        <h3
          className="text-base font-semibold text-[#0F1F1A] line-clamp-2 leading-6"
          title={product.name}
        >
          {product.name}
        </h3>
        <p className="text-sm text-[#6B7280] line-clamp-2 leading-relaxed">
          {product.description}
        </p>
        <span className="text-xs font-medium uppercase tracking-wider text-[#6B7280]">
          {product.category}
        </span>
      </div>

      {/* Actions: price + quantity stepper + Add to Cart */}
      <div className="p-4 mt-auto flex flex-col gap-3 border-t border-[#E5E7EB]">
        <div className="flex items-baseline justify-between gap-2">
          <span className="text-lg font-bold text-[#0F1F1A]">
            {formatPrice(product.priceCents)}
          </span>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={handleDecrease}
              disabled={quantity <= 1 || !inStock}
              className="w-7 h-7 rounded-lg border border-[#E5E7EB] bg-white text-[#0F1F1A] hover:bg-[#F5F5F5] flex items-center justify-center text-xs font-medium disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              aria-label="Decrease quantity"
            >
              −
            </button>
            <span className="w-5 text-center text-xs font-medium text-[#0F1F1A]">
              {quantity}
            </span>
            <button
              type="button"
              onClick={handleIncrease}
              disabled={quantity >= maxQty || !inStock}
              className="w-7 h-7 rounded-lg border border-[#E5E7EB] bg-white text-[#0F1F1A] hover:bg-[#F5F5F5] flex items-center justify-center text-xs font-medium disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              aria-label="Increase quantity"
            >
              +
            </button>
          </div>
        </div>
        <Button
          type="button"
          variant="tonal"
          onClick={handleAddToCart}
          disabled={!canAdd}
          className="w-full min-h-[44px] text-[#0F1F1A] hover:bg-[#F5F5F5]"
        >
          Add to Cart
        </Button>
      </div>
    </Card>
  );
}

export default ProductCard;
