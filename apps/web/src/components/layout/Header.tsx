/**
 * Header - sticky top navigation bar (2 rows).
 * Row main: logo + WARA wordmark, centered desktop search with autocomplete,
 * Account/Heart/Cart icons with badge.
 * Row nav: category links (NUEVOS, ROPA, ACCESORIOS, HOGAR, OFERTAS).
 * No slide animation, only opacity transitions.
 */
import { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import { cn } from '@/shared/lib/utils';
import { selectCartCount, addItem } from '@/features/cart/cartSlice';
import { useProductList } from '@/features/product/hooks/useProductList';
import { formatPrice } from '@/shared/lib/format-price';

const CATEGORIES = ['NUEVOS', 'ROPA', 'ACCESORIOS', 'HOGAR', 'OFERTAS'];

const magnifierSvg = (
  <svg
    className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#6B7280] pointer-events-none"
    fill="none"
    stroke="#6B7280"
    strokeWidth="1.5"
    viewBox="0 0 24 24"
    aria-hidden
  >
    <circle cx="11" cy="11" r="8" />
    <path d="m21 21-4.3-4.3" />
  </svg>
);

export function Header() {
  const [query, setQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const cartCount = useSelector(selectCartCount);
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { data: productsResult = { products: [] }, isLoading } = useProductList();
  const products: any[] = productsResult.products;

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setQuery(value);
    setIsOpen(value.length >= 2);
  };

  const handleFocus = () => {
    if (query.length >= 2) setIsOpen(true);
  };

  const handleBlur = () => {
    setTimeout(() => setIsOpen(false), 150);
  };

  const filtered = products.filter((p) =>
    p.name.toLowerCase().includes(query.toLowerCase()),
  );

  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/80 border-b border-[#E5E7EB]">
      {toastMessage && (
        <div
          className="fixed top-20 left-1/2 -translate-x-1/2 z-[60] bg-[#0F1F1A] text-white px-4 py-2 rounded-full text-sm shadow-lg animate-in fade-in slide-in-from-top-2 duration-200"
          role="alert"
        >
          {toastMessage}
        </div>
      )}
      {/* Row main */}
      <div className="max-w-[1200px] mx-auto px-6 h-[64px] flex items-center justify-between gap-4">
        {/* Left: logo + WARA wordmark */}
        <Link to="/" className="flex items-center gap-2">
          <img
            src="/logo-w-bag-512.png"
            alt="WARA"
            className="h-10 w-10 rounded-xl object-cover"
          />
          <span className="font-extrabold tracking-[-0.02em] text-[#0F1F1A] text-xl">
            WARA
          </span>
        </Link>

        {/* Center desktop: search */}
        <div className="relative w-[400px] shrink-0">
          <input
            type="text"
            placeholder="Buscar productos, marcas, categorías"
            value={query}
            onChange={handleInputChange}
            onFocus={handleFocus}
            onBlur={handleBlur}
            className={cn(
              'h-12 w-full rounded-full border border-[#E5E7EB] bg-white pl-10 pr-10 text-sm placeholder:text-[#9CA3AF] outline-none focus:ring-2 focus:ring-[#B8FF9F]',
            )}
          />
          {magnifierSvg}

          {isOpen && query.length >= 2 && !isLoading && (
            <div className="absolute z-50 mt-1 w-full max-h-[320px] overflow-y-auto border border-[#E5E7EB] bg-white rounded-xl shadow-lg">
              {filtered.length === 0 ? (
                <div className="px-4 py-2 text-sm text-[#6B7280]">
                  No se encontraron productos
                </div>
              ) : (
                <ul>
                  {filtered.slice(0, 6).map((p) => (
                    <li
                      key={p.id}
                      onClick={() => {
                        const priceCents =
                          typeof p.price === 'string' ? parseInt(p.price, 10) : p.price;
                        dispatch(
                          addItem({
                            productId: p.id,
                            name: p.name,
                            priceCents,
                            currency: p.currency,
                            imageUrl: p.imageUrl,
                            stock: p.stock,
                            quantity: 1,
                          }),
                        );
                        setToastMessage(`Agregado: ${p.name}`);
                        setQuery('');
                        setIsOpen(false);
                        setTimeout(() => setToastMessage(null), 2000);
                      }}
                      className="flex items-center gap-3 p-2 hover:bg-[#F5F5F5] cursor-pointer"
                    >
                      <img
                        src={p.imageUrl || '/logo-w-bag-512.png'}
                        alt={p.name}
                        className="w-10 h-10 rounded-lg object-cover bg-[#F5F5F5]"
                        onError={(e) => {
                          (e.currentTarget as HTMLImageElement).src = '/logo-w-bag-512.png';
                        }}
                      />
                      <div className="flex-1 min-w-0">
                        <p
                          className="text-sm font-medium text-[#0F1F1A] truncate"
                          title={p.name}
                        >
                          {p.name}
                        </p>
                        <p className="text-xs text-[#6B7280]">
                          {formatPrice(p.price)}
                        </p>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>

        {/* Right: Account, Heart, Cart with badge */}
        <div className="flex items-center gap-4">
          <button className="w-8 h-8 rounded-full border border-[#E5E7EB] flex items-center justify-center text-[#374151] hover:bg-[#F5F5F5] transition-colors opacity-100 transition-opacity">
            <svg className="w-5 h-5" fill="none" stroke="#374151" strokeWidth="1.5" viewBox="0 0 24 24" aria-hidden>
              <path d="M7 7h.01M7 7h.01M7 7l10 10M5.9 5.9a9 9 0 1112.7 12.7" />
            </svg>
          </button>
          <button className="w-8 h-8 rounded-full border border-[#E5E7EB] flex items-center justify-center text-[#374151] hover:bg-[#F5F5F5] transition-colors opacity-100 transition-opacity">
            <svg className="w-5 h-5" fill="none" stroke="#374151" strokeWidth="1.5" viewBox="0 0 24 24" aria-hidden>
              <path d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.682-1.682a4.5 4.5 0 00-6.364 0z" />
            </svg>
          </button>
          <button
            className="relative w-8 h-8 rounded-full border border-[#E5E7EB] flex items-center justify-center text-[#374151] hover:bg-[#F5F5F5] transition-colors opacity-100 transition-opacity"
            onClick={() => navigate('/cart')}
            aria-label={`Cart (${cartCount} items)`}
          >
            <svg className="w-5 h-5" fill="none" stroke="#374151" strokeWidth="1.5" viewBox="0 0 24 24" aria-hidden>
              <path d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4a2 2 0 000-4zm-8 2a2 2 0 11-4 0a2 2 0 004 0z" />
            </svg>
            {cartCount > 0 && (
              <span className="absolute -top-2 -right-2 bg-[#0F1F1A] text-white text-[10px] w-5 h-5 rounded-full flex items-center justify-center">
                {cartCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Row nav */}
      <nav className="max-w-[1200px] mx-auto px-6 h-[48px] flex items-center gap-6 border-t border-[#F5F5F5]">
        {CATEGORIES.map((label) => {
          const to = label === 'NUEVOS' ? '/' : label === 'ROPA' ? '/?cat=ropa' : label === 'ACCESORIOS' ? '/?cat=accesorios' : label === 'HOGAR' ? '/?cat=hogar' : '/ofertas';
          return (
            <Link
              key={label}
              to={to}
              className="uppercase tracking-[0.5px] font-medium text-[#374151] text-sm hover:text-black transition-colors opacity-100 transition-opacity"
            >
              {label}
            </Link>
          );
        })}
      </nav>
    </header>
  );
}

export default Header;
