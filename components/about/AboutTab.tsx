"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { useContent } from "@/components/providers/ContentProvider";
import { Icon } from "@/components/ui/Icon";
import { NowCard } from "@/components/profile/NowCard";
import { ResumeButton } from "@/components/profile/ResumeButton";

const ease = [0.22, 1, 0.36, 1] as const;

const WHAT_I_DO = [
  { icon: "Code2", title: "Technology", text: "Building web and product experiences end-to-end." },
  { icon: "Layers", title: "Product development", text: "Turning problems into products people can use." },
  { icon: "Rocket", title: "Entrepreneurship", text: "Exploring ideas as ventures, not just projects." },
  { icon: "Sparkles", title: "AI", text: "Building with AI agents and AI-assisted workflows." },
  { icon: "PackageCheck", title: "Digital products", text: "Shipping small, sharp, useful software." },
  { icon: "Brain", title: "Research", text: "Learning deeply, then applying it in the open." },
  { icon: "Users", title: "Community", text: "Learning and building alongside other people." },
];

const CARE_ABOUT = [
  "Building useful products",
  "Solving real-world problems",
  "Learning continuously",
  "Technology accessibility",
  "Youth opportunities",
  "Innovation",
];

export function AboutTab() {
  const { profile } = useContent();

  return (
    <div className="space-y-6">
      {/* About Me */}
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease }}
        className="rounded-2xl border border-border bg-surface p-5 card-shadow sm:p-6"
      >
        <h2 className="flex items-center gap-2 text-lg font-semibold tracking-tight text-text">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent-soft text-accent">
            <Icon name="UserRound" size={16} />
          </span>
          About me
        </h2>
        <p className="mt-3 text-[15px] leading-relaxed text-text-muted">{profile.longBio}</p>
        <p className="mt-3 text-[15px] leading-relaxed text-text-muted">{profile.bio}</p>
        {/* Only appears once a résumé has been added in /me */}
        <ResumeButton className="mt-4" />
      </motion.section>

      {/* What I Do */}
      <section className="rounded-2xl border border-border bg-surface p-5 card-shadow sm:p-6">
        <h2 className="flex items-center gap-2 text-lg font-semibold tracking-tight text-text">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent-soft text-accent">
            <Icon name="Zap" size={16} />
          </span>
          What I do
        </h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {WHAT_I_DO.map((item, i) => (
            <motion.div
              key={item.title}
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.35, ease, delay: Math.min(i * 0.04, 0.2) }}
              className="flex items-start gap-3 rounded-xl border border-border bg-surface-2 p-3.5"
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-surface text-accent">
                <Icon name={item.icon} size={17} />
              </span>
              <div>
                <h3 className="text-sm font-semibold text-text">{item.title}</h3>
                <p className="mt-0.5 text-sm text-text-muted">{item.text}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* What I Care About */}
      <section className="rounded-2xl border border-border bg-surface p-5 card-shadow sm:p-6">
        <h2 className="flex items-center gap-2 text-lg font-semibold tracking-tight text-text">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent-soft text-accent">
            <Icon name="Heart" size={16} />
          </span>
          What I care about
        </h2>
        <div className="mt-4 flex flex-wrap gap-2">
          {CARE_ABOUT.map((c) => (
            <span
              key={c}
              className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface-2 px-3.5 py-2 text-sm font-medium text-text-muted"
            >
              <Icon name="CheckCircle2" size={14} className="text-success" />
              {c}
            </span>
          ))}
        </div>
      </section>

      {/* Currently (Now) */}
      <section>
        <h2 className="mb-3 flex items-center gap-2 text-lg font-semibold tracking-tight text-text">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent-soft text-accent">
            <Icon name="Clock" size={16} />
          </span>
          Currently
        </h2>
        <NowCard />
        <Link
          href="/#contact"
          className="mt-3 inline-flex items-center gap-1.5 rounded-full accent-gradient px-4 py-2.5 text-sm font-semibold text-accent-contrast transition-opacity hover:opacity-90"
        >
          <Icon name="Handshake" size={15} />
          Let&apos;s work together
        </Link>
      </section>
    </div>
  );
}
