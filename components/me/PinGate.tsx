"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { Icon } from "@/components/ui/Icon";

/**
 * The PIN prompt for `/me`.
 *
 * Deliberately says as little as possible: it doesn't confirm whether an editor
 * exists behind it, and the error text comes from the server so this component
 * never has to know the PIN or the attempt count. On success the page is
 * re-fetched rather than swapped client-side, so the editor and its content are
 * only ever produced by a server that has verified the session cookie.
 */
export function PinGate({ reason }: { reason?: string }) {
  const router = useRouter();
  const [pin, setPin] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (busy) return;

    setBusy(true);
    setError(null);

    try {
      const response = await fetch("/api/me/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pin }),
      });
      const payload = (await response.json().catch(() => null)) as { error?: string } | null;

      if (!response.ok) {
        setError(payload?.error ?? `Sign-in failed (HTTP ${response.status}).`);
        setPin("");
        return;
      }

      router.refresh();
    } catch (cause) {
      setError(`Could not reach the server: ${(cause as Error).message}`);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-screen w-full max-w-md flex-col justify-center px-4 py-24">
      <div className="rounded-3xl border border-border bg-surface p-6 card-shadow sm:p-8">
        <span className="flex h-11 w-11 items-center justify-center rounded-2xl accent-gradient text-accent-contrast">
          <Icon name="Bookmark" size={20} />
        </span>

        <h1 className="mt-4 text-xl font-bold tracking-tight text-text">Content editor</h1>

        {reason ? (
          <div className="mt-3 rounded-xl border border-amber/30 bg-amber/10 p-3">
            <p className="text-sm text-text">{reason}</p>
          </div>
        ) : (
          <>
            <p className="mt-1 text-sm text-text-muted">
              Enter your PIN to edit this site&apos;s content.
            </p>

            <form onSubmit={submit} className="mt-5 space-y-3">
              <div>
                <label htmlFor="me-pin" className="mb-1.5 block text-sm font-medium text-text">
                  PIN
                </label>
                <input
                  id="me-pin"
                  type="password"
                  value={pin}
                  onChange={(event) => setPin(event.target.value)}
                  autoComplete="current-password"
                  autoFocus
                  aria-invalid={!!error}
                  aria-describedby={error ? "me-pin-error" : undefined}
                  className="w-full rounded-xl border border-border bg-surface-2 px-4 py-3 text-sm tracking-[0.3em] text-text placeholder:tracking-normal placeholder:text-text-faint focus:border-accent/50 focus:outline-none"
                  placeholder="••••••"
                />
              </div>

              {error && (
                <p
                  id="me-pin-error"
                  role="alert"
                  className="flex items-start gap-1.5 text-xs text-rose"
                >
                  <Icon name="Circle" size={11} className="mt-0.5 shrink-0 fill-current" />
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={busy || !pin}
                className="inline-flex w-full items-center justify-center gap-2 rounded-full accent-gradient px-5 py-3 text-sm font-semibold text-accent-contrast transition-opacity hover:opacity-90 disabled:opacity-50"
              >
                <Icon name={busy ? "Clock" : "ArrowRight"} size={16} />
                {busy ? "Checking…" : "Unlock"}
              </button>
            </form>
          </>
        )}

        <p className="mt-5 border-t border-border pt-4 text-xs leading-relaxed text-text-faint">
          This page is <code className="text-text-muted">noindex</code> but reachable by URL  -  the
          PIN is the only barrier, and there is no recovery if it&apos;s forgotten. Attempts are rate
          limited.
        </p>
      </div>
    </div>
  );
}
