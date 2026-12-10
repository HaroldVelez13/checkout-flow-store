import { useEffect, useState } from 'react';

/**
 * Application bootstrap hook.
 * Checks that VITE_API_URL is configured and signals readiness.
 * Enforces a minimum 600ms bootstrap delay so the AppLoader is visible
 * and the app never shows a blank screen on cold start.
 * PersistGate (inside Providers) handles redux-persist rehydration loading.
 */
export function useAppBootstrap() {
  const [isReady, setIsReady] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;

    const bootstrap = async () => {
      const apiUrl = import.meta.env.VITE_API_URL;
      if (!apiUrl) {
        setError('VITE_API_URL is not configured');
        setIsReady(true);
        return;
      }

      // Minimum 600ms so the loader is visible and no blank screen flashes
      timer = setTimeout(() => {
        setIsReady(true);
      }, 600);
    };

    bootstrap();

    return () => {
      if (timer) clearTimeout(timer);
    };
  }, []);

  return { isReady, error };
}
