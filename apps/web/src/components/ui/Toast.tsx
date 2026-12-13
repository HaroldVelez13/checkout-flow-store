/**
 * Toast.tsx - Toast notification system with CSS slide-in animations.
 * WARA brand colors: success bg-[#B8FF9F] text-[#0F1F1A],
 * error bg-[#0F1F1A] text-white, info bg-[#F5F5F5].
 * 3s auto-dismiss with progress bar and undo action button.
 * No Framer Motion dependency — pure CSS keyframes + React state timing.
 */

import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { Check, X, Info } from 'lucide-react';

type ToastType = 'success' | 'error' | 'info';

interface Toast {
  id: string;
  type: ToastType;
  title: string;
  description?: string;
  duration?: number;
  onUndo?: () => void;
  undoLabel?: string;
}

type ToastContextValue = {
  toast: (config: Omit<Toast, 'id'>) => string;
  dismiss: (id: string) => void;
};

const DEFAULT_DURATION = 3000;

const typeStyles: Record<ToastType, { bg: string; text: string; icon: string; border: string }> = {
  success: {
    bg: 'bg-[#B8FF9F]',
    text: 'text-[#0F1F1A]',
    icon: 'text-[#0F1F1A]',
    border: 'border-[#0F1F1A]/20',
  },
  error: {
    bg: 'bg-[#0F1F1A]',
    text: 'text-white',
    icon: 'text-white',
    border: 'border-white/10',
  },
  info: {
    bg: 'bg-[#F5F5F5]',
    text: 'text-[#0F1F1A]',
    icon: 'text-[#0F1F1A]',
    border: 'border-[#E5E7EB]',
  },
};

const icons: Record<ToastType, React.ElementType> = {
  success: Check,
  error: X,
  info: Info,
};

// Avoid TypeScript generics in runtime position (Babel/Jest cannot strip them).
const ToastContext = createContext(null);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState([] as Toast[]);

  const toast = useCallback((config: Omit<Toast, 'id'>) => {
    const id = Math.random().toString(36).slice(2, 9);
    const newToast: Toast = { id, duration: DEFAULT_DURATION, ...config };
    setToasts((prev) => [...prev, newToast]);
    return id;
  }, []);

  const dismiss = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  useEffect(() => {
    const timers: Record<string, ReturnType<typeof setTimeout>> = {};
    toasts.forEach((t) => {
      timers[t.id] = setTimeout(() => {
        dismiss(t.id);
      }, t.duration ?? DEFAULT_DURATION);
    });
    return () => {
      Object.values(timers).forEach((timer) => clearTimeout(timer));
    };
  }, [toasts, dismiss]);

  const value: ToastContextValue = { toast, dismiss };

  return (
    <ToastContext.Provider value={value as never}>
      {children}
      <div className="fixed top-4 right-4 z-[100] flex flex-col gap-2 pointer-events-none">
        {toasts.map((t) => {
          const style = typeStyles[t.type];
          const Icon = icons[t.type];
          const hasUndo = t.onUndo && t.undoLabel;
          return (
            <div
              key={t.id}
              className={`
                pointer-events-auto flex items-center gap-3 w-80 min-w-[320px] p-4 rounded-xl border shadow-[0_10px_40px_rgba(0,0,0,0.15)]
                ${style.bg} ${style.text} ${style.border} animate-slide-in
              `}
            >
              <div className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 ${style.icon}`}>
                <Icon className="w-3.5 h-3.5" />
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="text-sm font-semibold leading-tight">{t.title}</h4>
                {t.description && (
                  <p className="text-[11px] opacity-80 mt-0.5 leading-snug">{t.description}</p>
                )}
              </div>
              <button
                type="button"
                onClick={() => dismiss(t.id)}
                className="ml-2 shrink-0 w-5 h-5 rounded-full hover:bg-white/20 flex items-center justify-center text-[10px]"
              >
                <X className="w-3 h-3" />
              </button>
              {hasUndo && (
                <button
                  type="button"
                  onClick={() => {
                    t.onUndo?.();
                    dismiss(t.id);
                  }}
                  className="ml-2 shrink-0 text-xs underline underline-offset-2 hover:text-[#0F1F1A] transition-colors"
                >
                  {t.undoLabel}
                </button>
              )}
            </div>
          );
        })}
        {toasts.map((t) => {
          const style = typeStyles[t.type];
          const remaining = t.duration ?? DEFAULT_DURATION;
          return (
            <div
              key={t.id + '-progress'}
              className={`h-1 rounded-full overflow-hidden ${style.bg === 'bg-[#B8FF9F]' ? 'bg-[#0F1F1A]/30' : 'bg-white/20'} animate-progress`}
              style={{ animationDuration: `${remaining}ms` }}
            >
              <div
                className={`h-full ${style.text === 'text-white' ? 'bg-white' : 'bg-[#0F1F1A]'}`}
                style={t.duration ? { animationDuration: `${remaining}ms` } : {}}
              />
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext) as ToastContextValue | null;
  if (!ctx) {
    return { toast: () => '', dismiss: () => {} };
  }
  return ctx;
}

export default ToastProvider;
