/**
 * ConfirmModal.tsx - confirmation modal with backdrop blur and scale animation.
 * Used for: remove single cart item, vaciar carrito, ip_rate_limited retry.
 * WARA brand: backdrop bg-black/50, scale animation, #0F1F1A primary actions.
 */

import { useEffect, useRef, useState } from 'react';
import { X, AlertTriangle, RefreshCw } from 'lucide-react';
import { cn } from '@/shared/lib/utils';

interface ConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  description: string;
  confirmLabel: string;
  cancelLabel?: string;
  variant?: 'danger' | 'neutral' | 'info';
  showUndo?: boolean;
  undoLabel?: string;
  countdownSeconds?: number;
}

export function ConfirmModal({
  isOpen,
  onClose,
  onConfirm,
  title,
  description,
  confirmLabel,
  cancelLabel = 'Cancelar',
  variant = 'neutral',
  showUndo = false,
  undoLabel,
  countdownSeconds,
}: ConfirmModalProps) {
  const [countdown, setCountdown] = useState(countdownSeconds ?? 0);
  const timerRef = useRef(null as ReturnType<typeof setInterval> | null);
  const modalRef = useRef(null);

  const variantStyles = {
    danger: {
      bg: 'bg-[#0F1F1A]',
      text: 'text-white',
      border: 'border-white/10',
      icon: 'text-[#F87171]',
    },
    neutral: {
      bg: 'bg-white',
      text: 'text-[#0F1F1A]',
      border: 'border-[#E5E7EB]',
      icon: 'text-[#0F1F1A]',
    },
    info: {
      bg: 'bg-[#F5F5F5]',
      text: 'text-[#0F1F1A]',
      border: 'border-[#E5E7EB]',
      icon: 'text-[#0F1F1A]',
    },
  }[variant];

  const styles = variantStyles;

  // Countdown timer for rate-limited retries
  useEffect(() => {
    if (isOpen && countdownSeconds && countdown > 0) {
      timerRef.current = setInterval(() => {
        setCountdown((c) => (c > 1 ? c - 1 : 0));
      }, 1000);
    } else if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isOpen, countdownSeconds, countdown]);

  if (!isOpen) return null;

  const confirmDisabled = countdown > 0;

  return (
    <div
      className="fixed inset-0 z-[110] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 md:p-6 animate-fade-in"
      onClick={onClose}
    >
      <div
        className="fixed inset-0 z-[110] flex items-center justify-center p-4 md:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div
          ref={modalRef}
          className={cn(
            'relative w-full max-w-md rounded-2xl shadow-[0_20px_60px_rgba(0,0,0,0.25)] animate-[scale_0.2s_cubic-bezier(0.16,1,0.3,1)_both]',
            styles.bg,
            styles.border,
          )}
        >
          <button
            type="button"
            onClick={onClose}
            className="absolute top-4 right-4 w-8 h-8 rounded-full flex items-center justify-center text-[#6B7280] hover:text-[#0F1F1A] hover:bg-[#F5F5F5] transition-colors"
            aria-label="Cerrar"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center ${styles.icon}`}>
                {variant === 'danger' ? (
                  <AlertTriangle className="w-5 h-5" />
                ) : variant === 'info' ? (
                  <RefreshCw className="w-5 h-5" />
                ) : (
                  <X className="w-5 h-5" />
                )}
              </div>
              <h3 className="text-lg font-bold leading-tight {styles.text}">{title}</h3>
            </div>

            <p className="text-sm text-[#6B7280] mb-6 leading-relaxed">
              {countdown > 0
                ? `${description} (${countdown}s)`
                : description}
            </p>

            <div className="flex gap-3">
              <button
                type="button"
                onClick={onClose}
                disabled={confirmDisabled}
                className={cn(
                  'flex-1 h-11 rounded-full font-medium transition-colors border',
                  styles.bg === 'bg-white'
                    ? 'border-[#E5E7EB] text-[#6B7280] hover:bg-[#F5F5F5]'
                    : 'border-white/20 text-white/70 hover:bg-white/10',
                  confirmDisabled && 'opacity-50 cursor-not-allowed',
                )}
              >
                {cancelLabel}
              </button>
              <button
                type="button"
                onClick={onConfirm}
                disabled={confirmDisabled}
                className={cn(
                  'flex-1 h-11 rounded-full font-medium flex items-center justify-center gap-2 transition-colors',
                  styles.bg === 'bg-white'
                    ? 'bg-[#0F1F1A] text-white border border-[#0F1F1A] hover:bg-black'
                    : 'bg-white text-[#0F1F1A] border border-[#0F1F1A] hover:bg-[#F5F5F5]',
                  confirmDisabled && 'opacity-50 cursor-not-allowed',
                )}
              >
                {confirmDisabled && countdownSeconds ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    {confirmLabel} ({countdown}s)
                  </>
                ) : (
                  confirmLabel
                )}
              </button>
            </div>

            {showUndo && undoLabel && (
              <p className="mt-4 text-[10px] text-[#9CA3AF] text-center">
                {undoLabel}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default ConfirmModal;
