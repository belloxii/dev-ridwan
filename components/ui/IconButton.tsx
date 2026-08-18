"use client";

import { Icon } from "./Icon";
import { cn } from "@/lib/cn";

export function IconButton({
  label,
  icon,
  className,
  active = false,
  onClick,
  pressed = false,
}: {
  label: string;
  icon: string;
  className?: string;
  /** styled as "active" (e.g. liked) */
  active?: boolean;
  /** aria-pressed state (toggle) */
  pressed?: boolean;
  onClick?: (e: React.MouseEvent) => void;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={pressed}
      onClick={onClick}
      className={cn(
        "inline-flex h-9 w-9 items-center justify-center rounded-full transition-all duration-150 active:scale-90",
        active
          ? "bg-accent-soft text-accent"
          : "text-text-muted hover:bg-surface-2 hover:text-text",
        className,
      )}
    >
      <Icon name={icon} size={18} />
    </button>
  );
}
