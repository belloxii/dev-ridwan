"use client";

import { useCallback, useEffect, useState } from "react";

/**
 * Persist a piece of state in localStorage. Interactions in this app
 * (likes, bookmarks, comments) use this so a demo feels real across
 * reloads. Swap this out for API calls when a backend is added.
 */
export function useLocalStorage<T>(key: string, initialValue: T) {
  const [value, setValue] = useState<T>(initialValue);
  const [hydrated, setHydrated] = useState(false);

  // Read once on mount (client only) to avoid SSR hydration mismatch.
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(key);
      if (raw !== null) setValue(JSON.parse(raw) as T);
    } catch {
      /* ignore malformed/unavailable storage */
    }
    setHydrated(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  const set = useCallback(
    (next: T | ((prev: T) => T)) => {
      setValue((prev) => {
        const resolved = typeof next === "function" ? (next as (p: T) => T)(prev) : next;
        try {
          window.localStorage.setItem(key, JSON.stringify(resolved));
        } catch {
          /* storage may be unavailable (private mode) — keep in-memory */
        }
        return resolved;
      });
    },
    [key],
  );

  return [value, set, hydrated] as const;
}
