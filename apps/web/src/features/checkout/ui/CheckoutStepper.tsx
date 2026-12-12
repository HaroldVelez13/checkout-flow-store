/**
 * CheckoutStepper - sticky 5-step progress indicator.
 * Active state derived from location.pathname.
 * Steps: Productos > Carrito > Entrega > Pago > Resumen.
 * Sticky below header (top-[112px] z-30 bg-white border-b py-2.5).
 * Uniform pills h-7 px-3.5 text-xs font-medium rounded-full.
 * No slide, only fade/opacity.
 */

import { useLocation, Link } from 'react-router-dom';
import { cn } from '@/shared/lib/utils';

const STEPS = [
  { label: 'Productos', path: '/' },
  { label: 'Carrito', path: '/cart' },
  { label: 'Entrega', path: '/delivery' },
  { label: 'Pago', path: '/payment' },
  { label: 'Resumen', path: '/summary' },
] as const;

export function CheckoutStepper() {
  const location = useLocation();

  const activeIndex = (() => {
    const idx = STEPS.findIndex(
      (s) =>
        s.path === '/' ? location.pathname === '/' : location.pathname.startsWith(s.path),
    );
    return idx === -1 ? 0 : idx;
  })();

  return (
    <div className="sticky top-[112px] z-30 bg-white border-b border-[#E5E7EB] py-2.5">
      <div className="max-w-7xl mx-auto px-6 py-2.5 flex items-center gap-2">
        {STEPS.map((step, i) => (
          <Link
            key={step.path}
            to={step.path}
            className={cn(
              i <= activeIndex
                ? 'bg-[#0F1F1A] text-white border border-[#0F1F1A] h-7 px-3.5 text-xs font-medium rounded-full'
                : 'bg-white text-[#6B7280] border border-[#E5E7EB] h-7 px-3.5 text-xs rounded-full hover:border-[#0F1F1A]/20',
            )}
          >
            {step.label}
          </Link>
        ))}
      </div>
    </div>
  );
}

export default CheckoutStepper;
