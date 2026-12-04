"use client";

import Image from "next/image";
import { useState } from "react";
import { motion } from "framer-motion";
import { useContent } from "@/components/providers/ContentProvider";
import { Icon } from "@/components/ui/Icon";
import { ResumeButton } from "./ResumeButton";
import { cn } from "@/lib/cn";

const ease = [0.22, 1, 0.36, 1] as const;
const whatsappUrl = "https://wa.me/2348101237991?text=" + encodeURIComponent("Hello Ridwan, I found your portfolio website and would like to connect with you.");

export function ProfileHeader() {
  const { profile } = useContent();
  const [contactOpen, setContactOpen] = useState(false);
  const [connectOpen, setConnectOpen] = useState(false);

  return (
    <div className="overflow-hidden rounded-3xl border border-border bg-surface card-shadow">
      <div className="relative h-40 w-full sm:h-56">
        <Image src={profile.cover} alt="" fill loading="eager" className="object-cover" sizes="(min-width: 1024px) 760px, 100vw" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/25 to-transparent" />
      </div>
      <div className="relative px-4 pb-5 sm:px-6 sm:pb-6">
        <div className="flex items-end justify-between">
          <motion.div initial={{ opacity: 0, scale: 0.9, y: 12 }} animate={{ opacity: 1, scale: 1, y: 0 }} transition={{ duration: 0.5, ease }} className="-mt-12 sm:-mt-16">
            <div className="rounded-full border-4 border-surface bg-surface">
              <Image src={profile.avatar} alt={profile.avatarAlt} width={128} height={128} priority className="h-24 w-24 rounded-full object-cover sm:h-28 sm:w-28" />
            </div>
          </motion.div>
          <div className="mb-1 hidden items-center gap-2 sm:flex">
            <button type="button" onClick={() => setConnectOpen(true)} className="inline-flex items-center gap-1.5 rounded-full accent-gradient px-4 py-2.5 text-sm font-semibold text-accent-contrast transition-opacity hover:opacity-90"><Icon name="Handshake" size={15} /> Connect</button>
            <ResumeButton />
            <button type="button" onClick={() => setContactOpen(true)} className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface px-4 py-2 text-sm font-medium text-text transition-colors hover:bg-surface-2"><Icon name="Send" size={15} /> Contact</button>
          </div>
        </div>
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.08, ease }} className="mt-3">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <h1 className="text-2xl font-bold tracking-tight text-text sm:text-3xl">{profile.name}</h1>
            <span className="text-sm text-text-faint">{profile.handle}</span>
          </div>
          <p className="mt-1 text-sm font-medium text-gradient sm:text-base">{profile.headline}</p>
          <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm text-text-muted">
            <span className="inline-flex items-center gap-1.5"><Icon name="MapPin" size={15} /> {profile.locationFlag} {profile.location}</span>
            <span className="inline-flex items-center gap-1.5"><span className={cn("h-2 w-2 rounded-full", profile.statusLive ? "bg-success live-dot" : "bg-text-faint")} />{profile.status}</span>
          </div>
          <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-text-muted">{profile.bio}</p>
          <div className="mt-4 flex flex-wrap items-center gap-2">
            {profile.socials.filter((s) => s.label !== "WhatsApp").map((s) => (
              <a key={s.url} href={s.url} target="_blank" rel="noopener noreferrer" aria-label={s.label + ": " + s.handle} className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-border bg-surface-2 text-text-muted transition-all hover:border-accent/40 hover:text-accent active:scale-90"><Icon name={s.icon} size={17} /></a>
            ))}
          </div>
          <div className="mt-4 grid grid-cols-2 gap-2 sm:hidden">
            <button type="button" onClick={() => setConnectOpen(true)} className="inline-flex w-full items-center justify-center gap-1.5 rounded-full accent-gradient px-4 py-2.5 text-sm font-semibold text-accent-contrast"><Icon name="Handshake" size={15} /> Connect</button>
            <button type="button" onClick={() => setContactOpen(true)} className="inline-flex w-full items-center justify-center gap-1.5 rounded-full border border-border bg-surface px-4 py-2.5 text-sm font-medium text-text"><Icon name="Send" size={15} /> Contact</button>
            <ResumeButton full className="col-span-2" />
          </div>
        </motion.div>
      </div>
      {contactOpen && <Dialog title="Message me on WhatsApp" onClose={() => setContactOpen(false)}>
        <p className="text-sm leading-relaxed text-text-muted">Start a direct WhatsApp conversation. Your message will let me know you came from my portfolio website.</p>
        <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" onClick={() => setContactOpen(false)} className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#25D366] px-5 py-3 text-sm font-semibold text-white hover:opacity-90"><Icon name="MessageCircle" size={17} /> Message me on WhatsApp</a>
      </Dialog>}
      {connectOpen && <Dialog title="Connect with me" onClose={() => setConnectOpen(false)}>
        <p className="text-sm text-text-muted">Choose the platform where you would like to connect.</p>
        <div className="mt-4 space-y-2">
          <a href="https://www.linkedin.com/in/RidwanBA" target="_blank" rel="noopener noreferrer" onClick={() => setConnectOpen(false)} className="flex items-center gap-3 rounded-xl border border-border bg-surface-2 p-3 text-sm font-medium text-text transition-colors hover:border-accent/40"><Icon name="Linkedin" size={20} /> LinkedIn <span className="ml-auto text-xs text-text-faint">View profile</span></a>
          <a href="https://x.com/belloxii" target="_blank" rel="noopener noreferrer" onClick={() => setConnectOpen(false)} className="flex items-center gap-3 rounded-xl border border-border bg-surface-2 p-3 text-sm font-medium text-text transition-colors hover:border-accent/40"><Icon name="Twitter" size={20} /> X <span className="ml-auto text-xs text-text-faint">View profile</span></a>
        </div>
      </Dialog>}
    </div>
  );
}

function Dialog({ title, children, onClose }: { title: string; children: React.ReactNode; onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/55 p-4" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <div role="dialog" aria-modal="true" aria-label={title} className="w-full max-w-sm rounded-2xl border border-border bg-surface p-5 shadow-2xl">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-lg font-semibold text-text">{title}</h2>
          <button type="button" onClick={onClose} aria-label="Close dialog" className="rounded-full p-2 text-text-muted hover:bg-surface-2"><Icon name="X" size={18} /></button>
        </div>
        {children}
      </div>
    </div>
  );
}
