"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import type { Post } from "@/lib/types";
import { POST_TYPE_META, relativeDate, formatDate } from "@/lib/postMeta";
import { Avatar } from "@/components/ui/Avatar";
import { Icon } from "@/components/ui/Icon";
import { PostActions } from "./PostActions";
import { useContent } from "@/components/providers/ContentProvider";
import { cn } from "@/lib/cn";

const ease = [0.22, 1, 0.36, 1] as const;

export function PostCard({
  post,
  index = 0,
  onOpenProject,
}: {
  post: Post;
  index?: number;
  onOpenProject?: (slug: string) => void;
}) {
  const { getProject } = useContent();
  const meta = POST_TYPE_META[post.type];
  const project = post.projectSlug ? getProject(post.projectSlug) : undefined;
  const [heading, ...bodyLines] = post.text.split("\n\n");
  const body = bodyLines.join("\n\n");

  return (
    <motion.article
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.45, ease, delay: Math.min(index * 0.05, 0.25) }}
      className={cn(
        "overflow-hidden rounded-2xl border bg-surface card-shadow",
        post.featured ? "border-accent/30" : "border-border",
      )}
    >
      {/* Header */}
      <div className="flex items-center gap-3 px-4 pt-4">
        <Avatar src={post.authorAvatar} alt={`${post.author} avatar`} size={40} />
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <span className="truncate text-sm font-semibold text-text">{post.author}</span>
            <span className="text-xs text-text-faint">{post.authorHandle}</span>
          </div>
          <div className="flex items-center gap-1.5 text-xs text-text-faint">
            <time dateTime={post.date} title={formatDate(post.date)}>
              {relativeDate(post.date)}
            </time>
            <span aria-hidden>·</span>
            <span className={cn("inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-medium", meta.tone)}>
              <Icon name={meta.icon} size={11} /> {meta.label}
            </span>
          </div>
        </div>
      </div>

      {/* Body */}
      <div className="px-4 py-3">
        <h3 className="text-[15px] font-semibold leading-snug text-text">{heading}</h3>
        {body && (
          <p className="mt-1.5 whitespace-pre-line text-[15px] leading-relaxed text-text-muted">{body}</p>
        )}

        {/* Tags */}
        {post.tags.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-x-2 gap-y-1">
            {post.tags.map((t) => (
              <span key={t} className="text-xs font-medium text-accent">{t}</span>
            ))}
          </div>
        )}
      </div>

      {/* Image visual */}
      {post.visual === "image" && post.images?.[0] && (
        <div className="px-4 pb-3">
          <div
            className="relative overflow-hidden rounded-xl border border-border"
            style={{ aspectRatio: post.images[0].ratio ?? 16 / 9 }}
          >
            <Image
              src={post.images[0].src}
              alt={post.images[0].alt}
              fill
              loading="lazy"
              className="object-cover"
              // Matches the main column: full width below lg, ~720px inside it.
              sizes="(min-width: 1024px) 720px, 100vw"
            />
          </div>
        </div>
      )}

      {/* Project card visual */}
      {post.visual === "project" && project && (
        <div className="px-4 pb-3">
          <button
            type="button"
            onClick={() => onOpenProject?.(project.slug)}
            className="group flex w-full flex-col overflow-hidden rounded-xl border border-border bg-surface-2 text-left transition-all hover:border-accent/40 hover:card-shadow sm:flex-row"
          >
            <div className="relative aspect-video w-full shrink-0 sm:aspect-auto sm:w-36">
              <Image
                src={project.gallery[0]?.src ?? project.cover}
                alt={project.gallery[0]?.alt ?? project.coverAlt}
                fill
                loading="lazy"
                className="object-cover"
                sizes="(max-width: 640px) 100vw, 144px"
              />
            </div>
            <div className="flex min-w-0 flex-1 flex-col justify-center gap-1 p-3">
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold text-text">{project.name}</span>
                <StatusBadge status={project.status} />
              </div>
              <p className="line-clamp-2 text-xs text-text-muted">{project.tagline}</p>
              <span className="mt-0.5 inline-flex items-center gap-1 text-xs font-medium text-accent">
                View project
                <Icon name="ArrowRight" size={13} />
              </span>
            </div>
          </button>
        </div>
      )}

      <PostActions postId={post.id} likes={post.likes} comments={post.comments} shares={post.shares} />
    </motion.article>
  );
}

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    building: "text-amber bg-amber/10",
    launched: "text-success bg-success-soft",
    idea: "text-text-muted bg-surface",
    exploring: "text-accent bg-accent-soft",
  };
  return (
    <span className={cn("rounded-full px-2 py-0.5 text-[10px] font-medium capitalize", map[status] ?? "")}>
      {status}
    </span>
  );
}
