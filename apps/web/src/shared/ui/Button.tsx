import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/shared/lib/utils';
import { Icon } from './Icon.tsx';

const buttonVariants = cva(
  'inline-flex items-center justify-center whitespace-nowrap rounded-full text-[14px] font-medium transition-all duration-150 disabled:pointer-events-none disabled:opacity-50 select-none',
  {
    variants: {
      variant: {
        filled:
          'bg-md-primary text-md-onPrimary hover:bg-primary/90 focus-visible:ring-2 focus-visible:ring-md-primary/50 active:scale-[0.98] shadow-md-elev-1',
        tonal:
          'bg-md-primaryContainer text-md-onPrimaryContainer hover:bg-primaryContainer/80 focus-visible:ring-2 focus-visible:ring-md-primary active:scale-[0.98]',
        elevated:
          'bg-md-surface text-md-onSurface hover:bg-md-surfaceContainer focus-visible:ring-2 focus-visible:ring-md-outline active:scale-[0.98] shadow-md-elev-1',
        outlined:
          'border-1 border-md-outline bg-transparent text-md-primary hover:bg-md-surfaceContainerLow focus-visible:ring-2 focus-visible:ring-md-primary/50 active:scale-[0.98]',
        text:
          'bg-transparent text-md-primary hover:bg-md-surfaceContainerLow focus-visible:ring-2 focus-visible:ring-md-primary/50 active:scale-[0.98]',
        primary:
          'bg-[#0F1F1A] text-[#F5F5F5] hover:bg-[#143426] focus-visible:ring-2 focus-visible:ring-[#0F1F1A]/50 active:scale-[0.98]',
      },
      size: {
        default: 'h-[40px] min-w-[48px] px-6 py-2.5',
        sm: 'h-[36px] min-w-[40px] px-4 py-2',
        lg: 'h-[48px] min-w-[56px] px-8 py-3',
        icon: 'h-[40px] w-[40px] px-0',
      },
    },
    defaultVariants: {
      variant: 'filled',
      size: 'default',
    },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  icon?: string;
  iconPosition?: 'leading' | 'trailing';
  loading?: boolean;
}

export function Button({
  className,
  variant,
  size,
  icon,
  iconPosition = 'leading',
  loading,
  disabled,
  children,
  ...props
}: ButtonProps) {
  const isDisabled = disabled || loading;

  return (
    <button
      className={cn(buttonVariants({ variant, size, className }))}
      disabled={isDisabled}
      {...props}
    >
      {loading ? (
        <span className="flex items-center gap-1">
          <span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
        </span>
      ) : (
        <>
          {icon && iconPosition === 'leading' && (
            <Icon name={icon} size={18} className="mr-2" />
          )}
          {children}
          {icon && iconPosition === 'trailing' && (
            <Icon name={icon} size={18} className="ml-2" />
          )}
        </>
      )}
    </button>
  );
}
