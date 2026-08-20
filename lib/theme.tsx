"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import type { Theme } from "./types";

interface ThemeContextValue {
  theme: Theme;
  toggle: () => void;
  setTheme: (t: Theme) => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

const STORAGE_KEY = "portfolio-theme";

/** Browser-chrome colour per theme — must track `--bg` in globals.css. */
const THEME_COLOR: Record<Theme, string> = { light: "#fafafb", dark: "#0a0b10" };

/** The theme a first-time visitor gets. Deliberately not the OS preference. */
const DEFAULT_THEME: Theme = "light";

/**
 * Inline script (runs before paint) to set the theme class and avoid a flash.
 *
 * Light is the default rather than `prefers-color-scheme`, so the site looks the
 * same to a first-time visitor whatever their OS is set to. A stored choice still
 * wins, so anyone who has picked dark keeps it.
 */
export const themeInitScript = `
(function () {
  try {
    var theme = localStorage.getItem('${STORAGE_KEY}') || '${DEFAULT_THEME}';
    document.documentElement.classList.toggle('dark', theme === 'dark');
    document.documentElement.style.colorScheme = theme;
  } catch (e) {}
})();
`;

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<Theme>("light");

  // Sync initial state from the class the inline script already applied, and
  // correct the head's theme-color, which is authored for the light default.
  useEffect(() => {
    const isDark = document.documentElement.classList.contains("dark");
    setThemeState(isDark ? "dark" : "light");
    if (isDark) {
      document
        .querySelector('meta[name="theme-color"]')
        ?.setAttribute("content", THEME_COLOR.dark);
    }
  }, []);

  const apply = useCallback((t: Theme) => {
    document.documentElement.classList.toggle("dark", t === "dark");
    document.documentElement.style.colorScheme = t;
    // Keep the browser chrome in step. The static tag in the document head can
    // only describe one theme, so the toggle has to rewrite it.
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", THEME_COLOR[t]);
    try {
      localStorage.setItem(STORAGE_KEY, t);
    } catch {
      /* ignore */
    }
  }, []);

  const setTheme = useCallback(
    (t: Theme) => {
      setThemeState(t);
      apply(t);
    },
    [apply],
  );

  const toggle = useCallback(() => {
    setThemeState((prev) => {
      const next = prev === "dark" ? "light" : "dark";
      apply(next);
      return next;
    });
  }, [apply]);

  return (
    <ThemeContext.Provider value={{ theme, toggle, setTheme }}>{children}</ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used within ThemeProvider");
  return ctx;
}
