/**
 * Header - sticky top navigation bar (64px tall, white bg, hairline bottom).
 * Three elements only: left wordmark, center Stepper, right WhatsApp support.
 * Wompi quiet checkout pattern - no catalog menu.
 */
import { Link } from 'react-router-dom';
import { Icon } from '@/shared/ui/Icon.js';
import { Stepper } from '@/components/ui/Stepper.js';
import { cn } from '@/shared/lib/utils.js';

interface HeaderProps {
  className?: string;
}

export function Header({ className }: HeaderProps = {}) {
  return (
    <header
      className={cn(
        'sticky top-0 z-50 h-[64px] bg-white border-b border-b-[#B3C1D7]/40',
        'flex items-center justify-between px-4 sm:px-6 lg:px-8',
        'backdrop-blur supports-[backdrop-filter]:bg-white/90',
        className,
      )}
    >
      {/* Left: wordmark linked to home */}
      <Link to="/" className="flex items-center gap-2 text-md-onSurface">
        <span className="text-[18px] font-bold tracking-tight">checkout-flow-store</span>
      </Link>

      {/* Center: Stepper */}
      <div className="flex-1 max-w-[640px] mx-auto px-2 sm:px-4 lg:px-8">
        <Stepper />
      </div>

      {/* Right: WhatsApp support icon + link */}
      <div className="flex items-center gap-2 ml-auto">
        <Icon name="smartphone" size={20} className="text-md-onSurfaceVariant" />
        <a
          href="https://wa.me/1234567890"
          target="_blank"
          rel="noopener noreferrer"
          className="text-xs font-medium text-md-primary hover:underline"
          aria-label="Support via WhatsApp"
        >
          Support
        </a>
      </div>
    </header>
  );
}

export default Header;
