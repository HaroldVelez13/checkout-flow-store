import { useEffect, useState } from 'react';

/**
 * Professional full-screen application bootstrap loader.
 * Material Design 3 style: brand text, counter-rotating orb with pulsing
 * inner glow, animated ellipsis, and reassuring subtitle.
 * Respects prefers-reduced-motion.
 */
export function AppLoader({ error }: { error?: string | null }) {
  const [dots, setDots] = useState('');

  useEffect(() => {
    if (typeof window === 'undefined' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setDots('...');
      return;
    }
    const timer = setInterval(() => {
      setDots((prev) => (prev.length >= 3 ? '' : prev + '.'));
    }, 400);
    return () => clearInterval(timer);
  }, []);

  return (
    <div
      className="min-h-screen w-full bg-surface flex flex-col items-center justify-center text-onSurface"
      role="status"
      aria-label="Loading store"
    >
      {/* Brand */}
      <div className="mb-12">
        <span className="text-2xl font-bold tracking-wider text-primary">
          checkout-flow-store
        </span>
      </div>

      {/* Loader orb: dual counter-rotating ring + pulsing inner dot */}
      <div className="relative w-24 h-24 mb-6">
        <div
          className="absolute inset-0 w-full h-full rounded-full border-4 border-outline border-t-primary animate-spin-slow"
        />
        <div
          className="absolute inset-0 w-full h-full rounded-full border-2 border-surfaceContainer animate-[spin_2s_linear_infinite_reverse]"
        />
        <div
          className="absolute inset-2 w-full h-full rounded-full bg-primary animate-pulse-fast opacity-60"
        />
        <div
          className="absolute inset-3 rounded-full bg-surface shadow-[0_0_12px_rgba(91,46,140,0.6)]"
        />
      </div>

      {/* Animated loading text */}
      <div className="mb-2 text-base font-medium">
        Loading store{dots}
      </div>

      {/* Subtitle */}
      <p className="text-sm text-onSurfaceVariant">
        {error ? `Error: ${error}` : 'Securing your checkout'}
      </p>
    </div>
  );
}
