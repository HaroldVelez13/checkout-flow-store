/**
 * Header - sticky top navigation bar (3 rows).
 * Row1: AnnouncementBar (shipping + WhatsApp).
 * Row2: logo + wordmark, center search, right Account/Heart/Cart with badge.
 * Row3: category navigation links.
 */
import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { Icon } from '@/shared/ui/Icon.js';
import { cn } from '@/shared/lib/utils.js';
import type { RootState } from '@/store.js';

interface HeaderProps {
  className?: string;
}

export function Header({ className }: HeaderProps = {}) {
  const cartCount = useSelector((state: RootState) => state.cart?.items?.length ?? 0);

  return (
    <header className={cn('sticky top-0 z-50 bg-white', className)}>
      {/* Row 1: Announcement bar */}
      <div className="h-8 bg-[#0F1F1A] text-white text-xs flex items-center justify-center gap-2">
        <span>Envío gratis Bogotá + $6.500 nacional</span>
        <span className="text-[#0F1F1A]/20">|</span>
        <a
          href="tel:+573001234567"
          className="text-[#0F1F1A]/80 hover:text-white underline underline-offset-2"
          aria-label="WhatsApp +57 300 123 4567"
        >
          WhatsApp +57 300 123 4567
        </a>
      </div>

      {/* Row 2: main sticky bar */}
      <div
        className={cn(
          'h-[64px] border-b border-[#E5E7EB] flex items-center justify-between px-6 max-w-[1200px] mx-auto w-full',
          'backdrop-blur supports-[backdrop-filter]:bg-white/90',
        )}
      >
        {/* Left: logo + wordmark */}
        <Link to="/" className="flex items-center gap-2">
          <img src="/logo-w-bag-512.png" alt="WARA" className="h-10 w-10 rounded-xl" />
          <span className="font-extrabold tracking-[-0.02em] text-[#0F1F1A] text-xl">
            WARA
          </span>
        </Link>

        {/* Center: search */}
        <div className="flex-1 max-w-[520px] mx-auto px-2 sm:px-4 lg:px-8">
          <div className="relative w-full">
            <Icon
              name="search"
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-[#6B7280]"
              aria-hidden
            />
            <input
              type="search"
              placeholder="Buscar en WARA..."
              className="w-full h-10 rounded-full bg-[#F5F5F5] px-4 pl-10 text-sm focus:outline-none focus:ring-2 focus:ring-[#0F1F1A]"
            />
          </div>
        </div>

        {/* Right: Account, Heart, Cart with badge */}
        <div className="flex items-center gap-4">
          <button className="w-8 h-8 rounded-full border border-[#E5E7EB] flex items-center justify-center text-[#374151] hover:bg-[#F5F5F5] transition-colors">
            <Icon name="person" size={20} />
          </button>
          <button className="w-8 h-8 rounded-full border border-[#E5E7EB] flex items-center justify-center text-[#374151] hover:bg-[#F5F5F5] transition-colors">
            <Icon name="favorite" size={20} />
          </button>
          <button
            className="relative w-8 h-8 rounded-full border border-[#E5E7EB] flex items-center justify-center text-[#374151] hover:bg-[#F5F5F5] transition-colors"
            aria-label={`Cart (${cartCount} items)`}
          >
            <Icon name="shopping_cart" size={20} />
            {cartCount > 0 && (
              <span className="absolute top-1 right-1 z-10 h-5 min-w-5 rounded-full bg-[#0F1F1A] text-[10px] font-bold text-white flex items-center justify-center px-1">
                {cartCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Row 3: category navigation */}
      <nav className="h-[48px] border-b border-[#E5E7EB] flex items-center gap-6 px-6 max-w-[1200px] mx-auto w-full">
        {['NUEVOS', 'ROPA', 'ACCESORIOS', 'HOGAR', 'SALE'].map((label) => (
          <a
            key={label}
            href="#"
            className="uppercase tracking-[0.5px] font-medium text-[#374151] text-sm hover:text-black transition-colors"
          >
            {label}
          </a>
        ))}
      </nav>
    </header>
  );
}

export default Header;
