import * as React from 'react';
import { cn } from '@/shared/lib/utils';
import { Icon } from './Icon.tsx';

export interface DialogProps extends React.HTMLAttributes<HTMLDivElement> {
  isOpen: boolean;
  onClose: () => void;
  children: React.ReactNode;
  title?: string;
  level?: 3 | 5;
  closeOnScrimClick?: boolean;
}

export function Dialog({
  isOpen,
  onClose,
  children,
  title,
  level = 3,
  closeOnScrimClick = true,
  className,
  ...props
}: DialogProps) {
  if (!isOpen) {
    return null;
  }

  return (
    <div
      className={cn(
        'fixed inset-0 z-50 flex items-center justify-center',
        'bg-md-scrim backdrop-blur-sm',
        'animate-fade-in',
        className,
      )}
      onClick={closeOnScrimClick ? onClose : undefined}
      {...props}
    >
      <div
        className={cn(
          'relative flex items-center justify-center p-4 sm:p-6',
          'animate-scale-in',
          'w-full max-w-[360px] sm:max-w-[560px]',
        )}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className={cn(
            'relative w-full rounded-dialog bg-md-surfaceContainerHigh border border-md-outline',
            'shadow-md-dialog-3',
            level === 5 ? 'shadow-md-bottomsheet-5' : '',
            'text-md-onSurface',
          )}
        >
          {title && (
            <div className="flex items-center justify-between px-6 py-4 border-b border-md-outlineVariant">
              <h3 className="text-lg font-medium text-md-onSurface">
                {title}
              </h3>
              <button
                className="flex items-center justify-center w-8 h-8 text-md-onSurface/60 hover:bg-md-surfaceContainer hover:text-md-onPrimary rounded-full transition-colors"
                onClick={onClose}
                aria-label="Close"
              >
                <Icon name="close" size={20} />
              </button>
            </div>
          )}
          <div className="px-6 py-4">{children}</div>
        </div>
      </div>
    </div>
  );
}
