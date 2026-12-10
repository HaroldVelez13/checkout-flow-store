import * as React from 'react';
import { cn } from '@/shared/lib/utils';

export interface ModalProps extends React.HTMLAttributes<HTMLDivElement> {
  isOpen: boolean;
  onClose: () => void;
  children: React.ReactNode;
}

export function Modal({ isOpen, onClose, children, className }: ModalProps) {
  if (!isOpen) {
    return null;
  }

  return (
    <div
      className={cn('fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm', className)}
      onClick={onClose}
    >
      <div
        className="fixed inset-0 z-50 flex items-center justify-center p-4 md:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className={cn(
            'relative w-full max-w-md rounded-xl bg-white p-6 shadow-soft outline-none sm:max-w-2xl',
          )}
        >
          {children}
        </div>
      </div>
    </div>
  );
}
