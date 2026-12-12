/**
 * CheckoutStepper - sticky 5-step progress indicator.
 * Active state derived from location.pathname.
 * Steps: Productos > Carrito > Entrega > Pago > Resumen.
 * Sticky below header (top-[112px] on /, top-[64px] on checkout pages).
 * Uniform pills h-7 px-3.5 text-xs font-medium rounded-full.
 * Completed steps show a check mark; current step is black; future steps are gray.
 * No slide, only fade/opacity.
 */

import { useLocation, Link } from 'react-router-dom';
import { Check } from 'lucide-react';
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
  const isHome = location.pathname === '/';

  const activeIndex = (() => {
    const idx = STEPS.findIndex(
      (s) =>
        s.path === '/' ? location.pathname === '/' : location.pathname.startsWith(s.path),
    );
    return idx === -1 ? 0 : idx;
  })();

  const top = isHome ? 'top-[112px]' : 'top-[64px]';

  return (
    <div className={`sticky ${top} z-30 bg-white border-b border-[#E5E7EB] py-2.5`}>
      <div className="max-w-7xl mx-auto px-6 py-2.5 flex justify-center gap-2">
        {STEPS.map((step, i) => {
          const completed = i < activeIndex;
          const current = i === activeIndex;
          return (
            <Link
              key={step.path}
              to={step.path}
              className={cn(
                'h-7 px-3.5 text-xs font-medium rounded-full flex items-center justify-center gap-1',
                completed || current
                  ? 'bg-[#0F1F1A] text-white border border-[#0F1F1A]'
                  : 'bg-white text-[#6B7280] border border-[#E5E7EB] hover:border-[#0F1F1A]/20',
              )}
            >
              {completed ? (
                <>
                  <Check className="w-3 h-3 stroke-2" />
                  {step.label}
                </>
              ) : (
                step.label
              )}
            </Link>
          );
        })}
      </div>
    </div>
  );
}

export default CheckoutStepper;
