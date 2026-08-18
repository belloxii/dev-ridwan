"use client";

import { useTheme } from "@/lib/theme";
import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/cn";

export function ThemeToggle({ className }: { className?: string }) {
  const { theme, toggle } = useTheme();
  const isDark = theme === "dark";

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={isDark ? "Switch to light theme" : "Switch to dark theme"}
      className={cn(
        "inline-flex h-9 w-9 items-center justify-center rounded-full border border-border bg-surface text-text-muted transition-all hover:border-border-strong hover:text-text active:scale-90",
        className,
      )}
    >
      <Icon name={isDark ? "Sun" : "Moon"} size={17} />
    </button>
  );
}
