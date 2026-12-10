/**
 * Collapsible: controlled accordion-style collapsible panel per shadcn pattern.
 * Uses animated height transition via max-height.
 */
import * as React from 'react';
import { cn } from '@/shared/lib/utils';
import { ChevronDown } from 'lucide-react';

export interface CollapsibleProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  trigger: React.ReactNode;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

export function Collapsible({
  children,
  trigger,
  open = false,
  onOpenChange,
  className,
  ...props
}: CollapsibleProps) {
  const [contentRef, setContentRef] = useState<HTMLDivElement | null>(null);
  const [isAnimating, setIsAnimating] = useState(false);
  const [contentHeight, setContentHeight] = useState(0);
  const [mounted, setMounted] = useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  React.useEffect(() => {
    if (!contentRef || !mounted) return;
    if (open) {
      setIsAnimating(true);
      const height = contentRef.scrollHeight;
      setContentHeight(height);
      const timer = setTimeout(() => {
        setIsAnimating(false);
        setContentHeight(0);
      }, 300);
      return () => clearTimeout(timer);
    }
    setContentHeight(0);
    setIsAnimating(false);
  }, [open, contentRef, mounted]);

  const handleTriggerClick = () => {
    onOpenChange?.(!open);
  };

  return (
    <div className={cn('w-full overflow-hidden', className)} {...props}>
      <div className="flex items-center justify-between">
        <button
          onClick={handleTriggerClick}
          className="flex items-center gap-2 text-sm font-medium text-md-onSurface hover:text-md-primary transition-colors"
          aria-expanded={open}
        >
          {trigger}
          <ChevronDown
            size={16}
            className={cn('transition-transform duration-200', open && 'rotate-180')}
          />
        </button>
      </div>
      <div
        ref={setContentRef}
        className={cn(
          'overflow-hidden transition-all duration-300 ease-out',
          open && 'mt-2',
          isAnimating && 'max-height-[var(--radix-collapsible-content-height)]',
          !open && 'max-h-0',
        )}
        style={{ maxHeight: open ? contentHeight : 0 }}
      >
        {mounted && open && children}
      </div>
    </div>
  );
}

function useState<T>(initialValue: T | (() => T)): [T, React.Dispatch<React.SetStateAction<T>>] {
  return React.useState(initialValue);
}
