"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Icon } from "@/components/ui/Icon";
import { Avatar } from "@/components/ui/Avatar";
import { useLocalStorage } from "@/lib/useLocalStorage";
import { useContent } from "@/components/providers/ContentProvider";
import { cn } from "@/lib/cn";

interface Comment {
  id: string;
  author: string;
  text: string;
}

/**
 * Post interactions  -  like, bookmark, share, and comments.
 * All state is local + persisted to localStorage (clearly a demo, no
 * backend). Handlers are isolated so a real API can drop in later.
 */
export function PostActions({
  postId,
  likes,
  comments,
  shares,
}: {
  postId: string;
  likes: number;
  comments: number;
  shares: number;
}) {
  const { profile } = useContent();
  const [liked, setLiked] = useLocalStorage(`post-liked-${postId}`, false);
  const [saved, setSaved] = useLocalStorage(`post-saved-${postId}`, false);
  const [localComments, setLocalComments] = useLocalStorage<Comment[]>(
    `post-comments-${postId}`,
    [],
  );
  const [showComments, setShowComments] = useState(false);
  const [draft, setDraft] = useState("");
  const [copied, setCopied] = useState(false);

  const likeCount = likes + (liked ? 1 : 0);
  const commentCount = comments + localComments.length;

  const submitComment = (e: React.FormEvent) => {
    e.preventDefault();
    const text = draft.trim();
    if (!text) return;
    setLocalComments((prev) => [...prev, { id: `${prev.length + 1}-${text.length}`, author: profile.name, text }]);
    setDraft("");
  };

  const share = async () => {
    const url = typeof window !== "undefined" ? window.location.href : "";
    try {
      if (typeof navigator !== "undefined" && navigator.share) {
        await navigator.share({ title: "Post", url });
        return;
      }
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      /* user dismissed share sheet  -  ignore */
    }
  };

  return (
    <div className="border-t border-border">
      {/* Action bar */}
      <div className="flex items-center gap-1 px-2 py-1.5 sm:px-3">
        <ActionButton
          icon="Heart"
          label="Like"
          count={likeCount}
          active={liked}
          fill={liked}
          onClick={() => setLiked((v) => !v)}
        />
        <ActionButton
          icon="MessageCircle"
          label="Comments"
          count={commentCount}
          active={showComments}
          onClick={() => setShowComments((v) => !v)}
        />
        <div className="relative">
          <ActionButton icon="Share2" label="Share" count={shares} onClick={share} />
          <AnimatePresence>
            {copied && (
              <motion.span
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="absolute -top-9 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-lg bg-text px-2.5 py-1 text-xs font-medium text-bg"
              >
                Link copied
              </motion.span>
            )}
          </AnimatePresence>
        </div>
        <button
          type="button"
          aria-label={saved ? "Remove bookmark" : "Bookmark"}
          aria-pressed={saved}
          onClick={() => setSaved((v) => !v)}
          className={cn(
            "ml-auto inline-flex h-9 w-9 items-center justify-center rounded-full transition-all active:scale-90",
            saved ? "text-accent" : "text-text-muted hover:bg-surface-2 hover:text-text",
          )}
        >
          <Icon name="Bookmark" size={18} strokeWidth={saved ? 2.5 : 2} />
        </button>
      </div>

      {/* Comments */}
      <AnimatePresence initial={false}>
        {showComments && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden border-t border-border"
          >
            <div className="space-y-3 px-4 py-3">
              {localComments.length === 0 && (
                <p className="text-xs text-text-faint">
                  No comments yet  -  be the first. (Demo: comments are saved in your browser only.)
                </p>
              )}
              {localComments.map((c) => (
                <div key={c.id} className="flex items-start gap-2.5">
                  <Avatar src={profile.avatar} alt="" size={28} />
                  <div className="rounded-2xl rounded-tl-sm bg-surface-2 px-3 py-2">
                    <p className="text-xs font-semibold text-text">{c.author}</p>
                    <p className="text-sm text-text-muted">{c.text}</p>
                  </div>
                </div>
              ))}

              <form onSubmit={submitComment} className="flex items-center gap-2 pt-1">
                <Avatar src={profile.avatar} alt="" size={28} />
                <input
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  placeholder="Add a comment…"
                  aria-label="Add a comment"
                  className="h-9 flex-1 rounded-full border border-border bg-surface-2 px-4 text-sm text-text placeholder:text-text-faint focus:border-accent/50 focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={!draft.trim()}
                  aria-label="Post comment"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full accent-gradient text-accent-contrast transition-opacity disabled:opacity-40"
                >
                  <Icon name="Send" size={15} />
                </button>
              </form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function ActionButton({
  icon,
  label,
  count,
  active = false,
  fill = false,
  onClick,
}: {
  icon: string;
  label: string;
  count: number;
  active?: boolean;
  fill?: boolean;
  onClick?: () => void;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-sm font-medium transition-all active:scale-95",
        active ? "text-accent" : "text-text-muted hover:bg-surface-2 hover:text-text",
      )}
    >
      <span className={cn(active && fill && "[&_svg]:fill-current")}>
        <Icon name={icon} size={18} strokeWidth={active ? 2.4 : 2} />
      </span>
      <span className="tabular-nums">{count}</span>
    </button>
  );
}
