"use client";

import { useEffect, useState } from "react";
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

interface VisitorDetails {
  name: string;
  email: string;
}

type PendingAction = "like" | "share" | null;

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
  const [visitor, setVisitor] = useLocalStorage<VisitorDetails | null>("portfolio-visitor-details", null);
  const [liked, setLiked] = useLocalStorage(`post-liked-${postId}`, false);
  const [saved, setSaved] = useLocalStorage(`post-saved-${postId}`, false);
  const [localComments, setLocalComments] = useLocalStorage<Comment[]>(`post-comments-${postId}`, []);
  const [showComments, setShowComments] = useState(false);
  const [draft, setDraft] = useState("");
  const [copied, setCopied] = useState(false);
  const [identityOpen, setIdentityOpen] = useState(false);
  const [pendingAction, setPendingAction] = useState<PendingAction>(null);
  const [nameDraft, setNameDraft] = useState("");
  const [emailDraft, setEmailDraft] = useState("");
  const [engagementError, setEngagementError] = useState("");
  const [likeCount, setLikeCount] = useState(likes);
  const [shareCount, setShareCount] = useState(shares);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let active = true;
    fetch(`/api/posts/engagement?postId=${encodeURIComponent(postId)}`)
      .then((response) => response.ok ? response.json() : null)
      .then((data) => {
        if (active && data) {
          setLikeCount(Number(data.likes ?? likes));
          setShareCount(Number(data.shares ?? shares));
        }
      })
      .catch(() => undefined);
    return () => { active = false; };
  }, [postId, likes, shares]);

  const commentCount = comments + localComments.length;

  async function sendEngagement(action: "like" | "share", details: VisitorDetails, nextLiked?: boolean) {
    const response = await fetch("/api/posts/engagement", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        postId,
        name: details.name,
        email: details.email,
        action,
        ...(action === "like" ? { liked: nextLiked } : {}),
      }),
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.error || "Could not save this interaction.");
    setLikeCount(Number(data.likes ?? likeCount));
    setShareCount(Number(data.shares ?? shareCount));
  }

  const requestLike = async () => {
    if (!visitor?.name || !visitor?.email) {
      setPendingAction("like");
      setIdentityOpen(true);
      return;
    }
    const next = !liked;
    setBusy(true);
    setEngagementError("");
    try {
      await sendEngagement("like", visitor, next);
      setLiked(next);
    } catch (error) {
      setEngagementError(error instanceof Error ? error.message : "Could not save your like.");
    } finally {
      setBusy(false);
    }
  };

  const share = async (details?: VisitorDetails) => {
    const identity = details ?? visitor;
    if (!identity?.name || !identity?.email) {
      setPendingAction("share");
      setIdentityOpen(true);
      return;
    }

    const url = typeof window !== "undefined" ? `${window.location.origin}/#post-${postId}` : "";
    try {
      if (typeof navigator !== "undefined" && navigator.share) {
        await navigator.share({ title: "Ridwan's portfolio update", text: "Take a look at this update from Ridwan.", url });
      } else {
        await navigator.clipboard.writeText(url);
        setCopied(true);
        window.setTimeout(() => setCopied(false), 1600);
      }
      await sendEngagement("share", identity);
      setEngagementError("");
    } catch (error) {
      if (error instanceof Error && error.name === "AbortError") return;
      setEngagementError(error instanceof Error ? error.message : "Could not record your share.");
    }
  };

  const submitIdentity = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const details = { name: nameDraft.trim(), email: emailDraft.trim().toLowerCase() };
    if (!details.name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(details.email)) {
      setEngagementError("Enter your name and a valid email address.");
      return;
    }
    setVisitor(details);
    setIdentityOpen(false);
    setEngagementError("");
    const action = pendingAction;
    setPendingAction(null);
    if (action === "like") {
      setBusy(true);
      try {
        await sendEngagement("like", details, !liked);
        setLiked(!liked);
      } catch (error) {
        setEngagementError(error instanceof Error ? error.message : "Could not save your like.");
      } finally {
        setBusy(false);
      }
    } else if (action === "share") {
      await share(details);
    }
  };

  const submitComment = (event: React.FormEvent) => {
    event.preventDefault();
    const text = draft.trim();
    if (!text) return;
    setLocalComments((previous) => [...previous, {
      id: `${Date.now()}-${text.length}`,
      author: visitor?.name || profile.name,
      text,
    }]);
    setDraft("");
  };

  return (
    <div className="border-t border-border">
      <div className="flex items-center gap-1 px-2 py-1.5 sm:px-3">
        <ActionButton icon="Heart" label="Like" count={likeCount} active={liked} fill={liked} onClick={requestLike} disabled={busy} />
        <ActionButton icon="MessageCircle" label="Comments" count={commentCount} active={showComments} onClick={() => setShowComments((value) => !value)} />
        <div className="relative">
          <ActionButton icon="Share2" label="Share" count={shareCount} onClick={() => void share()} disabled={busy} />
          <AnimatePresence>
            {copied && (
              <motion.span initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="absolute -top-9 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-lg bg-text px-2.5 py-1 text-xs font-medium text-bg">
                Link copied
              </motion.span>
            )}
          </AnimatePresence>
        </div>
        <button type="button" aria-label={saved ? "Remove bookmark" : "Bookmark"} aria-pressed={saved} onClick={() => setSaved((value) => !value)} className={cn("ml-auto inline-flex h-9 w-9 items-center justify-center rounded-full transition-all active:scale-90", saved ? "text-accent" : "text-text-muted hover:bg-surface-2 hover:text-text")}>
          <Icon name="Bookmark" size={18} strokeWidth={saved ? 2.5 : 2} />
        </button>
      </div>

      {engagementError && <p role="status" className="px-4 pb-2 text-xs text-danger">{engagementError}</p>}

      <AnimatePresence>
        {identityOpen && (
          <motion.div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={(event) => { if (event.target === event.currentTarget) setIdentityOpen(false); }}>
            <motion.div role="dialog" aria-modal="true" aria-labelledby={`visitor-title-${postId}`} initial={{ opacity: 0, y: 16, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 12 }} className="w-full max-w-md rounded-2xl border border-border bg-surface p-6 shadow-2xl">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-accent">Join the conversation</p>
                  <h3 id={`visitor-title-${postId}`} className="mt-2 text-xl font-bold text-text">Before you engage</h3>
                  <p className="mt-2 text-sm leading-relaxed text-text-muted">Please share your name and email to {pendingAction === "like" ? "like this post" : "share this post"}. Your details help identify genuine engagement and are not displayed publicly.</p>
                </div>
                <button type="button" aria-label="Close" onClick={() => setIdentityOpen(false)} className="rounded-full p-2 text-text-muted hover:bg-surface-2"><Icon name="X" size={18} /></button>
              </div>
              <form onSubmit={submitIdentity} className="mt-5 space-y-3">
                <label className="block text-sm font-medium text-text">Name
                  <input required maxLength={120} autoComplete="name" value={nameDraft || visitor?.name || ""} onChange={(event) => setNameDraft(event.target.value)} placeholder="Your name" className="mt-1.5 h-11 w-full rounded-xl border border-border bg-surface-2 px-3 text-sm text-text outline-none focus:border-accent" />
                </label>
                <label className="block text-sm font-medium text-text">Email
                  <input required type="email" maxLength={200} autoComplete="email" value={emailDraft || visitor?.email || ""} onChange={(event) => setEmailDraft(event.target.value)} placeholder="you@example.com" className="mt-1.5 h-11 w-full rounded-xl border border-border bg-surface-2 px-3 text-sm text-text outline-none focus:border-accent" />
                </label>
                {engagementError && <p role="alert" className="text-xs text-danger">{engagementError}</p>}
                <button type="submit" disabled={busy} className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full accent-gradient px-5 text-sm font-semibold text-accent-contrast disabled:opacity-50">Continue <Icon name="ArrowRight" size={16} /></button>
                <p className="text-center text-[11px] leading-relaxed text-text-faint">Your name and email are stored with your interaction so likes can be counted once per post. They are not shown to other visitors.</p>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence initial={false}>
        {showComments && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }} className="overflow-hidden border-t border-border">
            <div className="space-y-3 px-4 py-3">
              {localComments.length === 0 && <p className="text-xs text-text-faint">No comments yet - be the first. Comments are saved in this browser only.</p>}
              {localComments.map((comment) => (
                <div key={comment.id} className="flex items-start gap-2.5">
                  <Avatar src={profile.avatar} alt="" size={28} />
                  <div className="rounded-2xl rounded-tl-sm bg-surface-2 px-3 py-2">
                    <p className="text-xs font-semibold text-text">{comment.author}</p>
                    <p className="text-sm text-text-muted">{comment.text}</p>
                  </div>
                </div>
              ))}
              <form onSubmit={submitComment} className="flex items-center gap-2 pt-1">
                <Avatar src={profile.avatar} alt="" size={28} />
                <input value={draft} onChange={(event) => setDraft(event.target.value)} placeholder="Add a comment…" aria-label="Add a comment" className="h-9 flex-1 rounded-full border border-border bg-surface-2 px-4 text-sm text-text placeholder:text-text-faint focus:border-accent/50 focus:outline-none" />
                <button type="submit" disabled={!draft.trim()} aria-label="Post comment" className="inline-flex h-9 w-9 items-center justify-center rounded-full accent-gradient text-accent-contrast transition-opacity disabled:opacity-40"><Icon name="Send" size={15} /></button>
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
  disabled = false,
  onClick,
}: {
  icon: string;
  label: string;
  count: number;
  active?: boolean;
  fill?: boolean;
  disabled?: boolean;
  onClick?: () => void;
}) {
  return (
    <button type="button" aria-label={label} aria-pressed={label === "Like" ? active : undefined} onClick={onClick} disabled={disabled} className={cn("inline-flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-sm font-medium transition-all active:scale-95 disabled:opacity-50", active ? "text-accent" : "text-text-muted hover:bg-surface-2 hover:text-text")}>
      <span className={cn(active && fill && "[&_svg]:fill-current")}><Icon name={icon} size={18} strokeWidth={active ? 2.4 : 2} /></span>
      <span className="tabular-nums">{count}</span>
    </button>
  );
}
