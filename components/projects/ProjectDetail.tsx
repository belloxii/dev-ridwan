"use client";

import Image from "next/image";
import type { Project } from "@/lib/types";
import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/cn";

const STATUS_META: Record<Project["status"], { label: string; tone: string }> = {
  building: { label: "Building", tone: "text-amber bg-amber/10" },
  launched: { label: "Launched", tone: "text-success bg-success-soft" },
  idea: { label: "Idea", tone: "text-text-muted bg-surface-2" },
  exploring: { label: "Exploring", tone: "text-accent bg-accent-soft" },
};

/**
 * The full project detail content. Rendered inside a modal on the feed
 * and inside the /projects/[slug] route. `variant` tweaks the "back"
 * control and heading level.
 */
export function ProjectDetail({
  project,
  onClose,
  variant = "modal",
}: {
  project: Project;
  onClose?: () => void;
  variant?: "modal" | "page";
}) {
  const status = STATUS_META[project.status];

  return (
    <div>
      {/* Hero */}
      <div className="relative h-48 w-full sm:h-64">
        <Image
          src={project.cover}
          alt={project.coverAlt}
          fill
          priority
          className="object-cover"
          sizes="(max-width: 768px) 100vw, 720px"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent" />

        {variant === "modal" && onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close project"
            className="absolute right-3 top-3 inline-flex h-9 w-9 items-center justify-center rounded-full bg-black/40 text-white backdrop-blur transition-colors hover:bg-black/60"
          >
            <Icon name="X" size={18} />
          </button>
        )}

        <div className="absolute bottom-0 left-0 right-0 p-4 sm:p-6">
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <span className={cn("rounded-full px-2.5 py-1 text-xs font-semibold", status.tone)}>
              {status.label}
            </span>
            {project.category.map((c) => (
              <span
                key={c}
                className="rounded-full bg-white/15 px-2.5 py-1 text-xs font-medium text-white backdrop-blur"
              >
                {c}
              </span>
            ))}
          </div>
          <h2 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">{project.name}</h2>
          <p className="mt-1 max-w-xl text-sm text-white/85">{project.tagline}</p>
        </div>
      </div>

      {/* Body */}
      <div className="space-y-6 p-4 sm:p-6">
        {/* Links */}
        <div className="flex flex-wrap gap-2">
          {project.links.map((link) => (
            <a
              key={link.label}
              href={link.url}
              target={link.url.startsWith("http") ? "_blank" : undefined}
              rel="noopener noreferrer"
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-medium transition-all active:scale-95",
                link.label.toLowerCase().includes("live")
                  ? "accent-gradient text-accent-contrast hover:opacity-90"
                  : "border border-border bg-surface text-text hover:bg-surface-2",
              )}
            >
              <Icon name={link.icon ?? "ExternalLink"} size={15} />
              {link.label}
            </a>
          ))}
        </div>

        <p className="text-[15px] leading-relaxed text-text-muted">{project.description}</p>

        {/* Problem / Solution */}
        <div className="grid gap-3 sm:grid-cols-2">
          <InfoBlock icon="Lightbulb" title="The problem" tone="rose">
            {project.problem}
          </InfoBlock>
          <InfoBlock icon="Sparkles" title="The solution" tone="accent">
            {project.solution}
          </InfoBlock>
        </div>

        {/* Role */}
        <InfoBlock icon="UserRound" title="My contribution">
          {project.role}
        </InfoBlock>

        {/* Tech */}
        <div>
          <SubHeading icon="Code2">Technology</SubHeading>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {project.tech.map((t) => (
              <span
                key={t}
                className="rounded-full border border-border bg-surface-2 px-3 py-1 text-xs font-medium text-text-muted"
              >
                {t}
              </span>
            ))}
          </div>
        </div>

        {/* Challenges / Results / Lessons */}
        <div className="grid gap-4 sm:grid-cols-3">
          <ListBlock icon="Zap" title="Challenges" items={project.challenges} />
          <ListBlock icon="TrendingUp" title="Results" items={project.results} />
          <ListBlock icon="Brain" title="Lessons learned" items={project.lessons} />
        </div>

        {/* Gallery */}
        {project.gallery.length > 0 && (
          <div>
            <SubHeading icon="Images">Gallery</SubHeading>
            <div className="mt-2 grid gap-3 sm:grid-cols-3">
              {project.gallery.map((g, i) => (
                <figure key={i} className="overflow-hidden rounded-xl border border-border">
                  <div className="relative aspect-[4/3]">
                    <Image src={g.src} alt={g.alt} fill loading="lazy" className="object-cover" sizes="(max-width: 640px) 100vw, 220px" />
                  </div>
                  {g.caption && (
                    <figcaption className="bg-surface-2 px-3 py-2 text-xs text-text-muted">{g.caption}</figcaption>
                  )}
                </figure>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function SubHeading({ icon, children }: { icon: string; children: React.ReactNode }) {
  return (
    <h3 className="flex items-center gap-1.5 text-sm font-semibold text-text">
      <Icon name={icon} size={15} className="text-accent" />
      {children}
    </h3>
  );
}

function InfoBlock({
  icon,
  title,
  tone = "accent",
  children,
}: {
  icon: string;
  title: string;
  tone?: "accent" | "rose";
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-xl border border-border bg-surface-2 p-4">
      <h3
        className={cn(
          "flex items-center gap-1.5 text-sm font-semibold",
          tone === "rose" ? "text-rose" : "text-accent",
        )}
      >
        <Icon name={icon} size={15} />
        {title}
      </h3>
      <p className="mt-1.5 text-sm leading-relaxed text-text-muted">{children}</p>
    </div>
  );
}

function ListBlock({ icon, title, items }: { icon: string; title: string; items: string[] }) {
  // A project with nothing real to say under a heading shows no heading, rather
  // than an empty one. This is what lets these arrays be left genuinely empty.
  if (items.length === 0) return null;
  return (
    <div>
      <SubHeading icon={icon}>{title}</SubHeading>
      <ul className="mt-2 space-y-1.5">
        {items.map((item, i) => (
          <li key={i} className="flex items-start gap-2 text-sm text-text-muted">
            <Icon name="Dot" size={16} className="mt-0.5 shrink-0 text-accent" />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
