"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useContent } from "@/components/providers/ContentProvider";
import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/cn";

interface Errors {
  name?: string;
  email?: string;
  message?: string;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function ContactSection() {
  const { profile } = useContent();
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [errors, setErrors] = useState<Errors>({});
  const [sent, setSent] = useState(false);

  const validate = (): Errors => {
    const e: Errors = {};
    if (!form.name.trim()) e.name = "Please enter your name.";
    if (!form.email.trim()) e.email = "Please enter your email.";
    else if (!EMAIL_RE.test(form.email.trim())) e.email = "Please enter a valid email address.";
    if (!form.message.trim()) e.message = "Please enter a message.";
    else if (form.message.trim().length < 10) e.message = "A little more detail helps (10+ characters).";
    return e;
  };

  const onSubmit = (ev: React.FormEvent) => {
    ev.preventDefault();
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length === 0) {
      // DEMO ONLY — no backend. Nothing is actually sent.
      setSent(true);
    }
  };

  const update =
    (field: keyof typeof form) =>
    (ev: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      setForm((f) => ({ ...f, [field]: ev.target.value }));
      if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }));
    };

  return (
    <section id="contact" className="scroll-mt-24">
      <div className="overflow-hidden rounded-3xl border border-border bg-surface card-shadow">
        <div className="accent-gradient px-6 py-8 text-center text-accent-contrast sm:px-10">
          <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Let&apos;s build something useful.
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-accent-contrast/85">
            {profile.contact.availability}
          </p>
        </div>

        <div className="grid gap-6 p-6 sm:p-8 lg:grid-cols-5">
          {/* Contact options */}
          <div className="space-y-3 lg:col-span-2">
            <h3 className="text-sm font-semibold text-text">Reach me directly</h3>
            {profile.socials.map((s) => (
              <a
                key={s.label}
                href={s.url}
                target={s.url.startsWith("http") ? "_blank" : undefined}
                rel="noopener noreferrer"
                className="flex items-center gap-3 rounded-xl border border-border bg-surface-2 p-3 transition-all hover:border-accent/40"
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-surface text-accent">
                  <Icon name={s.icon} size={17} />
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-medium text-text">{s.label}</p>
                  <p className="truncate text-xs text-text-muted">{s.handle}</p>
                </div>
              </a>
            ))}
            <p className="flex items-center gap-1.5 pt-1 text-xs text-text-faint">
              <Icon name="Clock" size={13} />
              {profile.contact.responseTime}
            </p>
          </div>

          {/* Form */}
          <div className="lg:col-span-3">
            <AnimatePresence mode="wait">
              {sent ? (
                <motion.div
                  key="sent"
                  role="status"
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="flex h-full flex-col items-center justify-center rounded-2xl border border-success/30 bg-success-soft p-8 text-center"
                >
                  <span className="flex h-12 w-12 items-center justify-center rounded-full bg-success/15 text-success">
                    <Icon name="CheckCircle2" size={26} />
                  </span>
                  <h3 className="mt-3 text-base font-semibold text-text">
                    Form validated — thanks, {form.name.split(" ")[0]}!
                  </h3>
                  <p className="mt-1 max-w-sm text-sm text-text-muted">
                    This is a front-end demo, so no message was actually sent. Wire this form to an
                    email service or API to make it live. For now, reach me through the links.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSent(false);
                      setForm({ name: "", email: "", message: "" });
                    }}
                    className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-border bg-surface px-4 py-2 text-sm font-medium text-text hover:bg-surface-2"
                  >
                    <Icon name="ArrowLeft" size={14} /> Send another
                  </button>
                </motion.div>
              ) : (
                <motion.form
                  key="form"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  onSubmit={onSubmit}
                  noValidate
                  className="space-y-4"
                >
                  <Field label="Name" htmlFor="c-name" error={errors.name}>
                    <input
                      id="c-name"
                      type="text"
                      value={form.name}
                      onChange={update("name")}
                      autoComplete="name"
                      aria-invalid={!!errors.name}
                      aria-describedby={errors.name ? "c-name-error" : undefined}
                      className={inputCls(!!errors.name)}
                      placeholder="Your name"
                    />
                  </Field>

                  <Field label="Email" htmlFor="c-email" error={errors.email}>
                    <input
                      id="c-email"
                      type="email"
                      value={form.email}
                      onChange={update("email")}
                      autoComplete="email"
                      aria-invalid={!!errors.email}
                      aria-describedby={errors.email ? "c-email-error" : undefined}
                      className={inputCls(!!errors.email)}
                      placeholder="you@example.com"
                    />
                  </Field>

                  <Field label="Message" htmlFor="c-message" error={errors.message}>
                    <textarea
                      id="c-message"
                      value={form.message}
                      onChange={update("message")}
                      rows={4}
                      aria-invalid={!!errors.message}
                      aria-describedby={errors.message ? "c-message-error" : undefined}
                      className={cn(inputCls(!!errors.message), "resize-none")}
                      placeholder="What would you like to build together?"
                    />
                  </Field>

                  <button
                    type="submit"
                    className="inline-flex w-full items-center justify-center gap-2 rounded-full accent-gradient px-5 py-3 text-sm font-semibold text-accent-contrast transition-opacity hover:opacity-90 active:scale-[0.99]"
                  >
                    <Icon name="Send" size={16} /> Send message
                  </button>
                  <p className="text-center text-xs text-text-faint">
                    Demo form — validates in the browser, no message is sent.
                  </p>
                </motion.form>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}

function inputCls(hasError: boolean) {
  return cn(
    "w-full rounded-xl border bg-surface-2 px-4 py-2.5 text-sm text-text placeholder:text-text-faint transition-colors focus:outline-none",
    hasError ? "border-rose focus:border-rose" : "border-border focus:border-accent/50",
  );
}

function Field({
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
