"use client";

import { useContent } from "@/components/providers/ContentProvider";
import { PostCard } from "./PostCard";
import { Avatar } from "@/components/ui/Avatar";
import { Icon } from "@/components/ui/Icon";

/** The default tab  -  a social feed of posts. */
export function PostsFeed({ onOpenProject }: { onOpenProject?: (slug: string) => void }) {
  const { posts, profile } = useContent();

  return (
    <div className="space-y-4">
      {/* A composer-style prompt (non-functional, sets the tone) */}
      <div className="flex items-center gap-3 rounded-2xl border border-border bg-surface px-4 py-3 card-shadow">
        <Avatar src={profile.avatar} alt="" size={40} />
        <div className="flex-1 rounded-full border border-border bg-surface-2 px-4 py-2.5 text-sm text-text-faint">
          Sharing what I build, learn and explore…
        </div>
        <span className="hidden h-9 w-9 shrink-0 items-center justify-center rounded-full bg-accent-soft text-accent sm:flex">
          <Icon name="Sparkles" size={17} />
        </span>
      </div>

      {posts.map((post, i) => (
        <PostCard key={post.id} post={post} index={i} onOpenProject={onOpenProject} />
      ))}

      <p className="py-6 text-center text-xs text-text-faint">
        More project notes and learning updates will appear here as I build and learn.
      </p>
    </div>
  );
}
