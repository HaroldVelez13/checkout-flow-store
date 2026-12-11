/**
 * Stepper - horizontal 3-step Material Design 3 checkout stepper.
 * Steps: 1. Products 2. Delivery 3. Payment.
 * Pure presentational + navigation logic. Uses useNavigate (must be inside Router).
 */
import { useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { setScreen } from '@/slices/uiSlice.js';
import { Icon } from '@/shared/ui/Icon.js';
import type { RootState } from '@/store.js';
import { cn } from '@/shared/lib/utils.js';

const STEPS = [
  { id: 'products', label: 'Products', route: '/' },
  { id: 'cardDelivery', label: 'Delivery', route: '/card-delivery' },
  { id: 'summary', label: 'Payment', route: '/summary' },
] as const;

type StepId = (typeof STEPS)[number]['id'];

interface StepperProps {
  className?: string;
}

export function Stepper({ className }: StepperProps = {}) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const screen = useSelector((state: RootState) => state.ui.screen);

  // currentIndex: 0/1/2 = current step, 3 = all completed (status screen)
  const currentIndex = useMemo(() => {
    switch (screen) {
      case 'products':
      case null:
        return 0;
      case 'cardDelivery':
        return 1;
      case 'summary':
        return 2;
      case 'status':
        return 3;
      default:
        return 0;
    }
  }, [screen]);

  const isCompleted = (index: number) => index < currentIndex;
  const isCurrent = (index: number) => index === currentIndex;

  const handleStepClick = (index: number, stepId: StepId) => {
    if (index >= currentIndex) return; // upcoming / current not clickable
    const route = STEPS[index].route;
    dispatch(setScreen(stepId));
    navigate(route);
  };

  return (
    <nav
      className={cn(
        'flex w-full items-center gap-2 px-4 py-2 overflow-x-auto',
        'scrollbar-hide sm:scrollbar-hide',
        className,
      )}
      aria-label="Checkout progress"
    >
      {STEPS.map((step, index) => {
        const completed = isCompleted(index);
        const current = isCurrent(index);
        const clickable = index < currentIndex;

        return (
          <div
            key={step.id}
            className={cn('flex flex-col items-center gap-1 min-w-[120px]')}
          >
            {/* Connector line from previous step */}
            {index > 0 && (
              <div
                className={cn(
                  'h-2 w-8 flex items-center',
                  completed || current ? 'bg-md-primary' : 'border-t border-md-outline',
                )}
              />
            )}

            {/* Step circle */}
            <button
              type="button"
              onClick={() => handleStepClick(index, step.id)}
              disabled={!clickable}
              aria-disabled={!clickable ? 'true' : undefined}
              aria-current={current ? 'step' : undefined}
              className={cn(
                'relative flex items-center justify-center w-8 h-8 rounded-full transition-colors',
                completed
                  ? 'bg-md-primary text-md-onPrimary'
                  : current
                    ? 'bg-md-primary text-md-onPrimary'
                    : 'border border-md-outline bg-surface text-md-onSurfaceVariant',
              )}
            >
              {completed ? (
                <Icon name="check" size={16} weight={500} />
              ) : (
                <span className="text-[12px] font-medium leading-none">
                  {index + 1}
                </span>
              )}
            </button>

            {/* Step label */}
            <span
              className={cn(
                'text-[11px] font-medium leading-none max-w-[100px] text-center',
                completed || current ? 'text-md-onSurface' : 'text-md-onSurfaceVariant',
              )}
            >
              {step.label}
            </span>
          </div>
        );
      })}
    </nav>
  );
}

export default Stepper;
