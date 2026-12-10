/**
 * Application bootstrap hook.
 * Checks that VITE_API_URL is configured and signals readiness.
 * Enforces a minimum 600ms bootstrap delay so the AppLoader is visible
 * and the app never shows a blank screen on cold start.
 * PersistGate (inside Providers) handles redux-persist rehydration loading.
 */

import { useEffect, useState, useRef } from 'react';

export function useAppBootstrap() {
  const [isReady, setIsReady] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const bootstrap = async () => {
      const apiUrl = import.meta.env.VITE_API_URL;
      if (!apiUrl) {
        setError('VITE_API_URL is not configured');
        setIsReady(true);
        return;
      }

      timerRef.current = setTimeout(() => {
        setIsReady(true);
      }, 600);
    };

    bootstrap();

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  return { isReady, error };
}
