import { useEffect, useState } from 'react';

/**
 * Application bootstrap hook.
 * Checks that VITE_API_URL is configured and signals readiness.
 * PersistGate (inside Providers) handles redux-persist rehydration loading.
 */
export function useAppBootstrap() {
  const [isReady, setIsReady] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const apiUrl = import.meta.env.VITE_API_URL;
    if (!apiUrl) {
      setError('VITE_API_URL is not configured');
      setIsReady(true);
      return;
    }
    setIsReady(true);
  }, []);

  return { isReady, error };
}
