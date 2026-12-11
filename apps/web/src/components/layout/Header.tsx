/**
 * Header - sticky top navigation bar (2 rows).
 * Row main: logo + WARA wordmark, centered desktop search, Account/Heart/Cart icons with badge.
 * Row nav: category links (NUEVOS, ROPA, ACCESORIOS, HOGAR, OFERTAS).
 * No slide animation, only opacity transitions.
 */
import { useSelector, useState } from 'react-redux';
import { Link } from 'react-router-dom';
import { cn } from '@/shared/lib/utils.js';
import type { RootState } from '@/store.js';

const CATEGORIES = ['NUEVOS', 'ROPA', 'ACCESORIOS', 'HOGAR', 'OFERTAS'];

const magnifierSvg = (
  <svg
    className="absolute left-3 top-3 w-4 h-4 text-[#6B7280]"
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
  const [searchOpen, setSearchOpen] = useState(false);
  const cartCount = useSelector(
    (state: RootState) => state.cart?.items?.length ?? 0,
  );

  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/80 border-b border-[#E5E7EB]">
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
        <div
          className={cn(
            'hidden md:flex relative w-full max-w-[520px]',
            searchOpen ? 'opacity-100 transition-opacity' : 'opacity-100 transition-opacity',
          )}
        >
          {magnifierSvg}
          <input
            type="text"
            placeholder="Buscar en WARA..."
            className="w-full h-10 rounded-full bg-[#F5F5F5] pl-10 pr-4 text-sm outline-none focus:ring-2 focus:ring-[#0F1F1A]"
          />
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
        {CATEGORIES.map((label) => (
          <a
            key={label}
            href="#"
            className="uppercase tracking-[0.5px] font-medium text-[#374151] text-sm hover:text-black transition-colors opacity-100 transition-opacity"
          >
            {label}
          </a>
        ))}
      </nav>
    </header>
  );
}

export default Header;
