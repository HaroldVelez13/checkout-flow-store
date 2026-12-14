/**
 * EmptyState.tsx - empty states for search no results, cart empty.
 * WARA brand: #0F1F1A, #B8FF9F, #F5F5F5. W-bag logo illustration.
 * CTA: "Seguir comprando" button.
 */

import { ShoppingBag, Search, Shirt } from 'lucide-react';
import { Button } from '@/shared/ui/Button';
import { cn } from '@/shared/lib/utils';

interface EmptyStateProps {
  type?: 'cart' | 'search' | 'products';
  title?: string;
  description?: string;
  ctaLabel?: string;
  onCta?: () => void;
  icon?: React.ReactNode;
}

const defaultIcons: Record<'cart' | 'search' | 'products', React.ReactNode> = {
  cart: <ShoppingBag className="w-8 h-8" />,
  search: <Search className="w-8 h-8" />,
  products: <Shirt className="w-8 h-8" />,
};

export function EmptyState({
  type = 'products',
  title,
  description,
  ctaLabel = 'Seguir comprando',
  onCta,
  icon: customIcon,
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center gap-4 py-16 text-center">
      <div
        className={cn(
          'w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-2',
          type === 'cart'
            ? 'bg-[#0F1F1A]/10 text-[#0F1F1A]/20 text-3xl'
            : 'bg-[#B8FF9F] text-[#0F1F1A] text-xl',
        )}
      >
        {customIcon ?? defaultIcons[type]}
      </div>

      {title && (
        <h2 className="text-xl font-bold text-[#0F1F1A] mb-2">{title}</h2>
      )}

      {description && (
        <p className="text-[#6B7280] mb-6 max-w-sm mx-auto leading-relaxed">
          {description}
        </p>
      )}

      {onCta && (
        <Button
          onClick={onCta}
          variant="primary"
          size="lg"
          className="bg-[#0F1F1A] text-[#F5F5F5] hover:bg-[#143426] h-12 px-8 rounded-lg max-w-xs w-full"
        >
          {ctaLabel}
        </Button>
      )}
    </div>
  );
}

export default EmptyState;
