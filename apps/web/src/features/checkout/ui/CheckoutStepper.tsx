/**
 * CheckoutStepper - sticky 5-step progress indicator.
 * Active state derived from location.pathname (not a prop).
 * Steps: Productos > Carrito > Entrega > Pago > Resumen.
 * Sticky below header (top-[112px]). Desktop row with circles + connectors;
 * mobile progress bar + "Paso X de 5 - <label>". No slide, only fade/opacity.
 */

import { useLocation, useNavigate, Link } from 'react-router-dom';
import { cn } from '@/shared/lib/utils';

const STEPS = [
  { label: 'Productos', path: '/' },
  { label: 'Carrito', path: '/cart' },
  { label: 'Entrega', path: '/delivery' },
  { label: 'Pago', path: '/payment' },
  { label: 'Resumen', path: '/summary' },
] as const;

interface CheckoutStepperProps {
  onStepChange?: (step: number) => void;
}

const STEP_COUNT = STEPS.length;

export function CheckoutStepper({ onStepChange }: CheckoutStepperProps = {}) {
  const location = useLocation();
  const navigate = useNavigate();

  const activeIndex =
    STEPS.findIndex((step) => location.pathname === step.path) ?? 0;
  const resolvedIndex = activeIndex === -1 ? 0 : activeIndex;

  const handleStepClick = (index: number) => {
    if (index < resolvedIndex) {
      navigate(STEPS[index].path);
      onStepChange?.(index + 1);
    }
  };

  const isCompleted = (index: number) => index < resolvedIndex;
  const isActive = (index: number) => index === resolvedIndex;

  return (
    <div
      className={cn(
        'sticky top-[112px] z-40 bg-white border-b border-[#E5E7EB] py-4',
      )}
    >
      {/* Desktop: row of steps with connectors */}
      <nav
        className="hidden md:flex items-center justify-between max-w-[1200px] mx-auto px-6"
        aria-label="Progreso de compra"
      >
        {STEPS.map((step, index) => {
          const completed = isCompleted(index);
          const active = isActive(index);
          const showConnector = index < STEP_COUNT - 1;
          const nextCompleted = isCompleted(index + 1);
          return (
            <div
              key={step.label}
              className="flex items-center gap-3 flex-1"
            >
              {showConnector && (
                <div
                  className={cn(
                    'flex-1 h-[2px]',
                    nextCompleted ? 'bg-[#0F1F1A]' : 'bg-[#E5E7EB]',
                  )}
                />
              )}
              <div className="flex flex-col items-center">
                <Link
                  to={step.path}
                  onClick={(e) => {
                    if (index < resolvedIndex) e.preventDefault();
                    handleStepClick(index);
                  }}
                  className={cn(
                    'w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-colors',
                    completed
                      ? 'bg-[#0F1F1A] text-white'
                      : active
                      ? 'bg-[#B8FF9F] text-[#0F1F1A] border border-[#0F1F1A]'
                      : 'bg-[#F5F5F5] border border-[#E5E7EB] text-[#6B7280]',
                  )}
                  aria-label={`Paso ${index + 1}: ${step.label}`}
                >
                  {completed ? (
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                      <path d="M5 13l4 4L19 7" />
                    </svg>
                  ) : (
                    String(index + 1)
                  )}
                </Link>
                <span
                  className={cn(
                    'mt-1 text-xs text-center leading-tight',
                    completed || active
                      ? 'font-medium text-[#0F1F1A]'
                      : 'text-[#6B7280]',
                  )}
                >
                  {step.label}
                </span>
              </div>
            </div>
          );
        })}
      </nav>

      {/* Mobile: progress bar + text */}
      <div className="md:hidden max-w-[1200px] mx-auto px-6 flex flex-col items-center gap-2">
        <div className="w-full h-[4px] bg-[#E5E7EB] rounded-full overflow-hidden">
          <div
            className="h-full bg-[#0F1F1A] transition-all duration-300"
            style={{ width: `${((resolvedIndex) / (STEP_COUNT - 1)) * 100}%` }}
          />
        </div>
        <p className="text-sm font-medium text-[#0F1F1A]">
          Paso {resolvedIndex + 1} de {STEP_COUNT} - {STEPS[resolvedIndex].label}
        </p>
      </div>
    </div>
  );
}

export default CheckoutStepper;
