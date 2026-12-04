"use client";

import { useId } from "react";

import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/cn";

/**
 * Label + hint + error wrapper shared by every field in the editor, following
 * the same pattern as the public contact form so the two look related.
 *
 * `useFieldId()` gives each field a stable id for its `<label for>`  -  `useId()`
 * is deliberate: it is identical on the server and the client, unlike a counter
 * or a random string.
 */
export function useFieldId(): string {
  return useId();
}

export function inputClass(hasError = false): string {
  return cn(
    "w-full rounded-xl border bg-surface-2 px-3.5 py-2.5 text-sm text-text placeholder:text-text-faint transition-colors focus:outline-none",
    hasError ? "border-rose focus:border-rose" : "border-border focus:border-accent/50",
  );
}

export interface FieldShellProps {
  label: string;
  htmlFor?: string;
  hint?: string;
  error?: string;
  className?: string;
  children: React.ReactNode;
}

export function FieldShell({ label, htmlFor, hint, error, className, children }: FieldShellProps) {
  return (
    <div className={className}>
      <label
        htmlFor={htmlFor}
        className="mb-1.5 flex items-baseline justify-between gap-3 text-sm font-medium text-text"
      >
        <span>{label}</span>
        {hint && <span className="text-xs font-normal text-text-faint">{hint}</span>}
      </label>
      {children}
      {error && (
        <p className="mt-1 flex items-center gap-1 text-xs text-rose" role="alert">
          <Icon name="Circle" size={11} className="fill-current" />
          {error}
        </p>
      )}
    </div>
  );
}
