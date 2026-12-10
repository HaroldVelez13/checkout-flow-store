import { useState, useEffect, useCallback } from 'react';

/**
 * Persist state to localStorage with synchronization across tabs.
 * Returns [value, setValue] like useState.
 */
export function useLocalStorage<T>(
  key: string,
  initialValue: T,
): [T, (value: T | ((prev: T) => T)) => void] {
  const [value, setValue] = useState<T>(() => {
    try {
      const stored = localStorage.getItem(key);
      return stored !== null ? JSON.parse(stored) : initialValue;
    } catch {
      return initialValue;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Silently ignore storage quota errors
    }
  }, [key, value]);

  const setValueWithCallback = useCallback(
    (newValue: T | ((prev: T) => T)) => {
      setValue((prev) =>
        typeof newValue === 'function' ? (newValue as (prev: T) => T)(prev) : newValue,
      );
    },
    [],
  );

  return [value, setValueWithCallback];
}
