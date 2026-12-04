"use client";

import { useState } from "react";

import { Field, inputCls } from "@/components/ui/Field";
import { Icon } from "@/components/ui/Icon";
import { EMAIL_RE } from "@/lib/chat/types";

/**
 * Google's four-colour "G".
 *
 * Local rather than an entry in `components/ui/Icon`'s map: everything in there
 * is monochrome and paints with `currentColor`, and it doubles as the icon picker
 * in `/me`. A brand mark that ignores the current colour would be the odd one out
 * in both roles. Google's own guidelines want the full-colour G on a sign-in
 * button anyway.
 */
function GoogleMark({ size = 17 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 18 18" aria-hidden>
      <path
        fill="#4285F4"
        d="M17.64 9.2c0-.64-.06-1.25-.16-1.84H9v3.48h4.84a4.14 4.14 0 0 1-1.8 2.72v2.26h2.91c1.7-1.57 2.69-3.88 2.69-6.62Z"
      />
      <path
        fill="#34A853"
        d="M9 18c2.43 0 4.47-.8 5.96-2.18l-2.91-2.26c-.81.54-1.84.86-3.05.86-2.34 0-4.32-1.58-5.03-3.7H.96v2.34A9 9 0 0 0 9 18Z"
      />
      <path
        fill="#FBBC05"
        d="M3.97 10.72a5.4 5.4 0 0 1 0-3.44V4.94H.96a9 9 0 0 0 0 8.12l3.01-2.34Z"
      />
      <path
        fill="#EA4335"
        d="M9 3.58c1.32 0 2.5.45 3.44 1.35l2.58-2.58C13.46.89 11.43 0 9 0A9 9 0 0 0 .96 4.94l3.01 2.34C4.68 5.16 6.66 3.58 9 3.58Z"
      />
    </svg>
  );
}

/**
 * How a conversation starts: sign in with Google, or just leave a name and an
 * email.
 *
 * Both are offered because both are legitimate. Google proves the address, which
 * is worth something to whoever is reading the inbox; the guest route asks for
 * nothing but a way to reply, which is worth something to whoever doesn't want to
 * hand over an account to say hello. The inbox shows plainly which one a message
 * came through.
 */
export function SignInPanel({
  onGoogle,
  onGuest,
  busy,
  error,
}: {
  onGoogle: () => void | Promise<void>;
  onGuest: (name: string, email: string) => void | Promise<void>;
  busy: boolean;
  error: string | null;
}) {
  const [mode, setMode] = useState<"choose" | "guest">("choose");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [fieldErrors, setFieldErrors] = useState<{ name?: string; email?: string }>({});

  const submitGuest = (ev: React.FormEvent) => {
    ev.preventDefault();
    const next: { name?: string; email?: string } = {};
    if (!name.trim()) next.name = "Please enter your name.";
    if (!email.trim()) next.email = "Please enter your email.";
    else if (!EMAIL_RE.test(email.trim())) next.email = "Please enter a valid email address.";
    setFieldErrors(next);
    if (Object.keys(next).length === 0) void onGuest(name.trim(), email.trim());
  };

  return (
    <div className="flex h-full flex-col justify-center rounded-2xl border border-border bg-surface-2/40 p-5 sm:p-6">
      <div className="text-center">
        <span className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-surface text-accent">
          <Icon name="MessagesSquare" size={20} />
        </span>
        <h3 className="mt-3 text-base font-semibold text-text">Start a conversation</h3>
        <p className="mx-auto mt-1 max-w-xs text-sm text-text-muted">
          Messages arrive in real time. Leave one and I&apos;ll reply here  -  you&apos;ll also get
          the thread back when you return.
        </p>
      </div>

      {error && (
        <p className="mt-4 flex items-start gap-1.5 rounded-xl border border-rose/30 bg-rose/10 px-3 py-2 text-xs text-rose" role="alert">
          <Icon name="Circle" size={11} className="mt-0.5 shrink-0 fill-current" />
          {error}
        </p>
      )}

      {mode === "choose" ? (
        <div className="mt-5 space-y-3">
          <button
            type="button"
            onClick={() => void onGoogle()}
            disabled={busy}
            className="flex w-full items-center justify-center gap-2.5 rounded-full border border-border bg-surface px-5 py-3 text-sm font-semibold text-text transition-colors hover:bg-surface-2 disabled:opacity-60"
          >
            {busy ? <Icon name="Loader2" size={16} className="animate-spin" /> : <GoogleMark />}
            Continue with Google
          </button>

          <div className="flex items-center gap-3">
            <span className="h-px flex-1 bg-border" />
            <span className="text-xs text-text-faint">or</span>
            <span className="h-px flex-1 bg-border" />
          </div>

          <button
            type="button"
            onClick={() => setMode("guest")}
            className="flex w-full items-center justify-center gap-2 rounded-full border border-border bg-surface-2 px-5 py-3 text-sm font-medium text-text transition-colors hover:border-accent/40"
          >
            <Icon name="UserRound" size={15} />
            Use my name and email
          </button>

          <p className="pt-1 text-center text-[11px] leading-relaxed text-text-faint">
            Google confirms your email address, which helps me know a message is real. Either
            way, only your name, email and messages are stored.
          </p>
        </div>
      ) : (
        <form onSubmit={submitGuest} noValidate className="mt-5 space-y-3">
          <Field label="Name" htmlFor="chat-name" error={fieldErrors.name}>
            <input
              id="chat-name"
              type="text"
              value={name}
              onChange={(ev) => setName(ev.target.value)}
              autoComplete="name"
              aria-invalid={!!fieldErrors.name}
              aria-describedby={fieldErrors.name ? "chat-name-error" : undefined}
              className={inputCls(!!fieldErrors.name)}
              placeholder="Your name"
            />
          </Field>

          <Field label="Email" htmlFor="chat-email" error={fieldErrors.email}>
            <input
              id="chat-email"
              type="email"
              value={email}
              onChange={(ev) => setEmail(ev.target.value)}
              autoComplete="email"
              aria-invalid={!!fieldErrors.email}
              aria-describedby={fieldErrors.email ? "chat-email-error" : undefined}
              className={inputCls(!!fieldErrors.email)}
              placeholder="you@example.com"
            />
          </Field>

          <button
            type="submit"
            disabled={busy}
            className="inline-flex w-full items-center justify-center gap-2 rounded-full accent-gradient px-5 py-3 text-sm font-semibold text-accent-contrast transition-opacity hover:opacity-90 disabled:opacity-60"
          >
            {busy ? <Icon name="Loader2" size={16} className="animate-spin" /> : <Icon name="MessagesSquare" size={16} />}
            Start chatting
          </button>

          <button
            type="button"
            onClick={() => setMode("choose")}
            className="flex w-full items-center justify-center gap-1.5 py-1 text-xs font-medium text-text-muted hover:text-text"
          >
            <Icon name="ArrowLeft" size={13} /> Back
          </button>

          <p className="text-center text-[11px] leading-relaxed text-text-faint">
            This email isn&apos;t verified, so it&apos;s shown to me as unverified.
          </p>
        </form>
      )}
    </div>
  );
}
