/**
 * ProductCard - clean product card (MD3), ratio 1/1, Spanish labels.
 * Pure presentational: no data fetching.
 *
 * Root: w-full max-w-[360px] h-[420px] flex flex-col rounded-xl bg-white
 * border border-[#E5E7EB] shadow-sm hover:shadow-md transition-shadow overflow-hidden.
 * Media: aspect-square 1/1 imageUrl object-cover.
 * Badge: EN STOCK / AGOTADO pill.
 * Info: title, description, price (COP) + "Agregar al carrito" button.
 * No var/let, only const.
 */
import { formatPrice } from '@/shared/lib/format-price.js';
import { cn } from '@/shared/lib/utils.js';

interface ProductMediaProps {
  imageUrl: string;
  name: string;
}

interface ProductBadgeProps {
  stock: number;
}

interface ProductInfoProps {
  name: string;
  description: string;
  price: string | number;
}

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

const CARD = 'w-full max-w-[360px] h-[420px] flex flex-col rounded-xl bg-white border border-[#E5E7EB] shadow-sm hover:shadow-md transition-shadow duration-200 overflow-hidden';
const MEDIA = 'relative w-full h-[240px] bg-[#F5F5F5] overflow-hidden';

function ProductMedia({ imageUrl, name }: ProductMediaProps) {
  return (
    <div className={cn(MEDIA, 'aspect-square [aspect-ratio:1/1]')}>
      {imageUrl ? (
        <img
          src={imageUrl}
          alt={name}
          loading="lazy"
          decoding="async"
          className="w-full h-full object-cover object-center"
        />
      ) : (
        <div className="w-full h-full flex items-center justify-center bg-[#F5F5F5] text-[#9CA3AF] text-2xl font-bold">
          {name.split(' ').map((w) => w[0]).join('').toUpperCase().slice(0, 2)}
        </div>
      )}
    </div>
  );
}

function ProductBadge({ stock }: ProductBadgeProps) {
  const label = stock > 0 ? 'EN STOCK' : 'AGOTADO';
  return (
    <span className="absolute top-2 right-2 px-2.5 py-1 text-xs font-semibold rounded-full bg-white text-[#0F1F1A] border border-[#E5E7EB] shadow-sm">
      {label}
    </span>
  );
}

function ProductInfo({ name, description, price }: ProductInfoProps) {
  const priceCents =
    typeof price === 'string' ? parseInt(price, 10) : price;
  return (
    <div className="p-4 flex flex-col gap-2 flex-1">
      <h3 className="text-base font-semibold text-[#0F1F1A] line-clamp-2 leading-6" title={name}>
        {name}
      </h3>
      <p className="text-sm text-[#6B7280] line-clamp-2 leading-relaxed">
        {description}
      </p>
      <div className="mt-auto flex items-baseline gap-2">
        <span className="text-lg font-bold text-[#0F1F1A]">
          {formatPrice(priceCents)}
        </span>
      </div>
    </div>
  );
}

export function ProductCard({ product, onAddToCart }: ProductCardProps) {
  const priceCents =
    typeof product.price === 'string' ? parseInt(product.price, 10) : product.price;

  const handleAddToCart = () => {
    onAddToCart(product.id, 1, priceCents, product.currency);
  };

  return (
    <div className={CARD}>
      <div className="relative">
        <ProductMedia imageUrl={product.imageUrl} name={product.name} />
        <ProductBadge stock={product.stock} />
      </div>
      <ProductInfo
        name={product.name}
        description={product.description}
        price={product.price}
      />
      <button
        type="button"
        onClick={handleAddToCart}
        className="w-full h-10 rounded-full bg-[#0F1F1A] text-white text-sm font-medium hover:bg-black transition-colors"
      >
        Agregar al carrito
      </button>
    </div>
  );
}

export default ProductCard;
