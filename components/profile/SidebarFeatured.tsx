"use client";

import Image from "next/image";
import { useContent } from "@/components/providers/ContentProvider";
import { Icon } from "@/components/ui/Icon";

/** Compact featured-project card for the desktop sidebar. */
export function SidebarFeatured({ onOpen }: { onOpen: (slug: string) => void }) {
  const { profile, getProject } = useContent();
  const project = getProject(profile.featuredProjectSlug);
  if (!project) return null;

  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-surface card-shadow">
      <button
        type="button"
        onClick={() => onOpen(project.slug)}
        className="group block w-full text-left"
        aria-label={`Open featured project: ${project.name}`}
      >
        <div className="relative aspect-[16/10] w-full overflow-hidden">
          <Image
            src={project.cover}
            alt={project.coverAlt}
            fill
            loading="lazy"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
            sizes="320px"
          />
          <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-black/40 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur">
            <Icon name="Star" size={11} /> Featured
          </span>
        </div>
        <div className="p-4">
          <h3 className="text-sm font-semibold tracking-tight text-text">{project.name}</h3>
          <p className="mt-1 line-clamp-2 text-xs text-text-muted">{project.tagline}</p>
          <span className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-accent">
            View project
            <Icon name="ArrowRight" size={12} className="transition-transform group-hover:translate-x-0.5" />
          </span>
        </div>
      </button>
    </div>
  );
}
