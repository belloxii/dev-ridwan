"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { useState } from "react";
import { useContent } from "@/components/providers/ContentProvider";
import { Icon } from "@/components/ui/Icon";
import { ResumeButton } from "./ResumeButton";
import { Modal } from "@/components/ui/Modal";
import { cn } from "@/lib/cn";

const ease = [0.22, 1, 0.36, 1] as const;

export function ProfileHeader() {
  const { profile } = useContent();
  const [connectOpen, setConnectOpen] = useState(false);
  const [contactOpen, setContactOpen] = useState(false);
  const linkedin = profile.socials.find((social) => social.label.toLowerCase() === "linkedin");
  const xProfile = profile.socials.find((social) => social.label.toLowerCase() === "x");
  const whatsappMessage = encodeURIComponent("Hi Ridwan, I found your portfolio website and would like to connect with you.");
  const whatsappUrl = `https://wa.me/2348101237991?text=${whatsappMessage}`;

  return (
    <div className="overflow-hidden rounded-3xl border border-border bg-surface card-shadow">
      {/* Cover */}
      <div className="relative h-40 w-full sm:h-56">
        <Image
          src={profile.cover}
          alt=""
          fill
          // Eager (it's above the fold) but deliberately not `priority`: a
          // preload link for a responsive `fill` image resolves its `sizes`
          // media query before layout, so the browser often ends up using a
          // different candidate and the preload is wasted.
          loading="eager"
          className="object-cover"
          // Main column is full-width below lg, then 1152 - 48 padding - 320 sidebar - 24 gap.
          sizes="(min-width: 1024px) 760px, 100vw"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/25 to-transparent" />
      </div>

      <div className="relative px-4 pb-5 sm:px-6 sm:pb-6">
        {/* Avatar overlapping the cover */}
        <div className="flex items-end justify-between">
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.5, ease }}
            className="-mt-12 sm:-mt-16"
          >
            <div className="rounded-full border-4 border-surface bg-surface">
              <Image
                src={profile.avatar}
                alt={profile.avatarAlt}
                width={128}
                height={128}
                priority
                className="h-24 w-24 rounded-full object-cover sm:h-28 sm:w-28"
              />
            </div>
          </motion.div>

          {/* Desktop action buttons */}
          <div className="mb-1 hidden items-center gap-2 sm:flex">
            <button type="button" onClick={() => setConnectOpen(true)} className="inline-flex items-center gap-1.5 rounded-full accent-gradient px-4 py-2 text-sm font-semibold text-accent-contrast transition-opacity hover:opacity-90"><Icon name="Handshake" size={15} /> Connect</button>
            <ResumeButton />
            <button type="button" onClick={() => setContactOpen(true)} className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface px-4 py-2 text-sm font-medium text-text transition-colors hover:bg-surface-2"><Icon name="Send" size={15} /> Contact</button>
          </div>
        </div>

        {/* Identity */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.08, ease }}
          className="mt-3"
        >
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <h1 className="text-2xl font-bold tracking-tight text-text sm:text-3xl">{profile.name}</h1>
            <span className="text-sm text-text-faint">{profile.handle}</span>
          </div>

          <p className="mt-1 text-sm font-medium text-gradient sm:text-base">{profile.headline}</p>

          {/* Meta row */}
          <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm text-text-muted">
            <span className="inline-flex items-center gap-1.5">
              <Icon name="MapPin" size={15} /> {profile.locationFlag} {profile.location}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span
                className={cn(
                  "h-2 w-2 rounded-full",
                  profile.statusLive ? "bg-success live-dot" : "bg-text-faint",
                )}
              />
              {profile.status}
            </span>
          </div>

          {/* Bio */}
          <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-text-muted">{profile.bio}</p>

          {/* Social links */}
          <div className="mt-4 flex flex-wrap items-center gap-2">
            {profile.socials.map((s) => (
              <a
                key={s.url}
                href={s.url}
                target={s.url.startsWith("http") ? "_blank" : undefined}
                rel="noopener noreferrer"
                aria-label={`${s.label}: ${s.handle}`}
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-border bg-surface-2 text-text-muted transition-all hover:border-accent/40 hover:text-accent active:scale-90"
              >
                <Icon name={s.icon} size={17} />
              </a>
            ))}
          </div>

          {/* Mobile action buttons */}
          <div className="mt-4 grid grid-cols-2 gap-2 sm:hidden">
            <button type="button" onClick={() => setConnectOpen(true)} className="inline-flex w-full items-center justify-center gap-1.5 rounded-full accent-gradient px-4 py-2.5 text-sm font-semibold text-accent-contrast transition-opacity hover:opacity-90"><Icon name="Handshake" size={15} /> Connect</button>
            <button type="button" onClick={() => setContactOpen(true)} className="inline-flex items-center justify-center gap-1.5 rounded-full border border-border bg-surface px-4 py-2.5 text-sm font-medium text-text transition-colors hover:bg-surface-2"><Icon name="Send" size={15} /> Contact</button>
            {/* Spans the row so the two-column rhythm above is preserved */}
            <ResumeButton full className="col-span-2" />
          </div>
        </motion.div>
      </div>
      <Modal open={connectOpen} onClose={() => setConnectOpen(false)} label="Connect with Ridwan">
        <div className="p-6 sm:p-8">
          <div className="flex items-start justify-between gap-4">
            <div><p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">Let's connect</p><h2 className="mt-2 text-2xl font-bold text-text">Find me on social media</h2><p className="mt-2 text-sm text-text-muted">Choose a platform to view my profile and connect.</p></div>
            <button type="button" onClick={() => setConnectOpen(false)} aria-label="Close" className="rounded-full p-2 text-text-muted hover:bg-surface-2"><Icon name="X" size={18} /></button>
          </div>
          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            {linkedin && <a href={linkedin.url} target="_blank" rel="noopener noreferrer" onClick={() => setConnectOpen(false)} className="flex items-center gap-3 rounded-2xl border border-border bg-surface-2 p-4 transition-colors hover:border-accent/40"><span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#0A66C2]/10 text-[#0A66C2]"><Icon name="Linkedin" size={22} /></span><span><span className="block font-semibold text-text">LinkedIn</span><span className="text-sm text-text-muted">{linkedin.handle}</span></span><Icon name="ArrowUpRight" size={17} className="ml-auto text-text-faint" /></a>}
            {xProfile && <a href={xProfile.url} target="_blank" rel="noopener noreferrer" onClick={() => setConnectOpen(false)} className="flex items-center gap-3 rounded-2xl border border-border bg-surface-2 p-4 transition-colors hover:border-accent/40"><span className="flex h-11 w-11 items-center justify-center rounded-xl bg-surface text-text"><Icon name="Twitter" size={21} /></span><span><span className="block font-semibold text-text">X</span><span className="text-sm text-text-muted">{xProfile.handle}</span></span><Icon name="ArrowUpRight" size={17} className="ml-auto text-text-faint" /></a>}
          </div>
        </div>
      </Modal>
      <Modal open={contactOpen} onClose={() => setContactOpen(false)} label="Message me on WhatsApp">
        <div className="p-6 sm:p-8">
          <div className="flex items-start justify-between gap-4">
            <div><p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">Contact</p><h2 className="mt-2 text-2xl font-bold text-text">Message me on whatsapp</h2><p className="mt-2 text-sm leading-relaxed text-text-muted">Start a WhatsApp conversation. A short message will be prepared for you, and you can edit it before sending.</p></div>
            <button type="button" onClick={() => setContactOpen(false)} aria-label="Close" className="rounded-full p-2 text-text-muted hover:bg-surface-2"><Icon name="X" size={18} /></button>
          </div>
          <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" onClick={() => setContactOpen(false)} className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#25D366] px-5 py-3 font-semibold text-[#062b16] transition-opacity hover:opacity-90"><Icon name="MessageCircle" size={19} /> Continue to WhatsApp <Icon name="ArrowUpRight" size={16} /></a>
          <p className="mt-3 text-center text-xs text-text-faint">WhatsApp: +234 810 123 7991</p>
        </div>
      </Modal>
    </div>
  );
}

  following,
  hydrated,
  onToggle,
  full = false,
}: {
  following: boolean;
  hydrated: boolean;
  onToggle: () => void;
  full?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={following}
      className={cn(
        "inline-flex items-center justify-center gap-1.5 rounded-full px-4 py-2.5 text-sm font-semibold transition-all active:scale-95 sm:py-2",
        full && "w-full",
        following
          ? "border border-border bg-surface-2 text-text"
          : "accent-gradient text-accent-contrast hover:opacity-90",
      )}
    >
      <Icon name={following ? "Check" : "Handshake"} size={15} />
      {/* Avoid hydration flash: only show state-dependent label after hydration */}
      {hydrated ? (following ? "Connected" : "Connect") : "Connect"}
    </button>
  );
}
