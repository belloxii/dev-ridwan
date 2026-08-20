"use client";

import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/cn";

/**
 * The labelled-input pairing used by the contact form and the chat composer.
 *
 * These started out module-private in `ContactSection`; the chat composer would
 * have been a second copy, so they live here instead.
 *
 * `components/me/PinGate.tsx` deliberately does *not* use them. Its single input
 * is spaced for a PIN (`tracking-[0.3em]`, taller padding) and its error line
 * hangs differently, so pulling it in here would mean parameterising both away
 * for one caller.
 */

/** Input/textarea classes, reddened when the field is in error. */
export function inputCls(hasError: boolean) {
  return cn(
    "w-full rounded-xl border bg-surface-2 px-4 py-2.5 text-sm text-text placeholder:text-text-faint transition-colors focus:outline-none",
    hasError ? "border-rose focus:border-rose" : "border-border focus:border-accent/50",
  );
}

/**
 * A label, a control, and an error message wired together.
 *
 * The error `<p>`'s id is `${htmlFor}-error`, which is what the control should
 * point `aria-describedby` at when it's invalid.
 */
export function Field({
  label,
  htmlFor,
  error,
  children,
}: {
  label: string;
  htmlFor: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label htmlFor={htmlFor} className="mb-1.5 block text-sm font-medium text-text">
        {label}
      </label>
      {children}
      {error && (
        <p
          id={`${htmlFor}-error`}
          className="mt-1 flex items-center gap-1 text-xs text-rose"
          role="alert"
        >
          <Icon name="Circle" size={11} className="fill-current" />
          {error}
        </p>
      )}
    </div>
  );
}
