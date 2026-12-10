import * as React from 'react';
import { cn } from '@/shared/lib/utils';

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: 'default' | 'secondary' | 'destructive' | 'warning' | 'success' | 'outline';
}

export function Badge({ className, variant = 'default', ...props }: BadgeProps) {
  const variants = {
    default: 'bg-md-primary text-md-onPrimary',
    secondary: 'bg-md-surfaceContainer text-md-onSurface',
    destructive: 'bg-red-600 text-white',
    warning: 'bg-orange-500 text-white',
    success: 'bg-green-600 text-white',
    outline: 'border border-md-outline bg-transparent text-md-onSurface',
  };

  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors',
        variants[variant],
        className,
      )}
      {...props}
    />
  );
}
