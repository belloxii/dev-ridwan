"use client";

import { useContent } from "@/components/providers/ContentProvider";
import { Icon } from "@/components/ui/Icon";

/**
 * Direct contact options only. There is deliberately no pretend form:
 * visitors can open an email draft or start a WhatsApp conversation.
 */
export function ContactSection() {
  const { profile } = useContent();
  const whatsapp = profile.socials.find((social) => social.label === "WhatsApp");
  const emailHref = `mailto:${profile.email}?subject=${encodeURIComponent("Portfolio enquiry")}`;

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
          <div className="space-y-3 lg:col-span-2">
            <h3 className="text-sm font-semibold text-text">Find me online</h3>
            {profile.socials
              .filter((social) => social.label !== "WhatsApp")
              .map((social) => (
                <a
                  key={social.url}
                  href={social.url}
                  target={social.url.startsWith("http") ? "_blank" : undefined}
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 rounded-xl border border-border bg-surface-2 p-3 transition-all hover:border-accent/40"
                >
                  <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-surface text-accent">
                    <Icon name={social.icon} size={17} />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-sm font-medium text-text">{social.label}</span>
                    <span className="block truncate text-xs text-text-muted">{social.handle}</span>
                  </span>
                </a>
              ))}
          </div>

          <div className="space-y-4 lg:col-span-3">
            <div>
              <h3 className="text-lg font-semibold text-text">Get in touch directly</h3>
              <p className="mt-1 text-sm leading-relaxed text-text-muted">
                For roles, projects, technical collaborations or product enquiries, contact me
                using either option below. These links open your email app or WhatsApp.
              </p>
            </div>

            <a
              href={emailHref}
              className="flex items-center gap-4 rounded-2xl border border-border bg-surface-2 p-4 transition-colors hover:border-accent/50 hover:bg-accent-soft/30"
            >
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-accent">
                <Icon name="Mail" size={20} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-semibold text-text">Email me</span>
                <span className="block break-all text-sm text-text-muted">{profile.email}</span>
              </span>
              <Icon name="ArrowUpRight" size={17} className="shrink-0 text-text-muted" />
            </a>

            {whatsapp && (
              <a
                href={whatsapp.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-4 rounded-2xl border border-border bg-surface-2 p-4 transition-colors hover:border-accent/50 hover:bg-accent-soft/30"
              >
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-accent">
                  <Icon name="MessageCircle" size={20} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold text-text">Chat on WhatsApp</span>
                  <span className="block text-sm text-text-muted">Open a direct WhatsApp conversation</span>
                </span>
                <Icon name="ArrowUpRight" size={17} className="shrink-0 text-text-muted" />
              </a>
            )}

            <p className="flex items-center gap-1.5 pt-1 text-xs text-text-faint">
              <Icon name="Clock" size={13} />
              {profile.contact.responseTime}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
