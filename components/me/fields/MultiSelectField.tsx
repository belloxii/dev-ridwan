"use client";

import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/cn";

import { FieldShell } from "./FieldShell";

export interface MultiSelectFieldProps<T extends string> {
  label: string;
  value: T[];
  options: readonly T[];
  onChange: (value: T[]) => void;
  hint?: string;
  className?: string;
}

/**
 * Several choices from a closed set  -  project categories, for instance.
 *
 * Rendered as toggle buttons rather than a multiple `<select>`, which is close
 * to unusable on touch devices.
 */
export function MultiSelectField<T extends string>({
  label,
  value,
  options,
  onChange,
  hint,
  className,
}: MultiSelectFieldProps<T>) {
  const toggle = (option: T) =>
    onChange(value.includes(option) ? value.filter((item) => item !== option) : [...value, option]);

  return (
    <FieldShell label={label} hint={hint} className={className}>
      <div className="flex flex-wrap gap-1.5">
        {options.map((option) => {
          const selected = value.includes(option);
          return (
            <button
              key={option}
              type="button"
              onClick={() => toggle(option)}
              aria-pressed={selected}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors",
                selected
                  ? "border-accent/40 bg-accent-soft text-accent"
                  : "border-border bg-surface-2 text-text-muted hover:text-text",
              )}
            >
              {selected && <Icon name="Check" size={12} />}
              {option}
            </button>
          );
        })}
      </div>
    </FieldShell>
  );
}
