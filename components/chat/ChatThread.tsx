"use client";

import { useEffect, useRef } from "react";
import { motion } from "framer-motion";

import { Icon } from "@/components/ui/Icon";
import type { ChatMessage } from "@/lib/chat/types";
import { cn } from "@/lib/cn";

/**
 * The conversation itself, from whichever side is reading it.
 *
 * `perspective` decides which bubbles sit on the right: the visitor's own in the
 * public chat, the owner's own in `/me`. Same messages, same component, mirrored.
 *
 * `counterpartAvatar` is a node rather than a URL on purpose. On the public side
 * it's a local file and `Avatar` (next/image) is right; in the inbox it's a Google
 * profile URL, which next/image refuses because it isn't in `next.config.ts`'s
 * `remotePatterns`. Keeping that choice at the call site means this component
 * never has to know the difference.
 *
 * Scrolls to the newest message whenever one arrives, and is an `aria-live`
 * region so a screen reader hears a reply land without going looking for it.
 */
export function ChatThread({
  messages,
  perspective,
  counterpartAvatar,
  loading,
  empty,
}: {
  messages: ChatMessage[];
  perspective: "visitor" | "owner";
  counterpartAvatar: React.ReactNode;
  loading: boolean;
  /** Replaces the default "no messages yet" copy, which is written for a visitor. */
  empty?: React.ReactNode;
}) {
  const endRef = useRef<HTMLDivElement>(null);
  const count = messages.length;

  useEffect(() => {
    // `block: "nearest"` keeps this inside the scroll container instead of
    // dragging the whole page down to the composer.
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [count]);

  return (
    <div
      className="flex-1 space-y-3 overflow-y-auto px-1 py-2"
      aria-live="polite"
      aria-busy={loading}
      aria-label="Conversation"
    >
      {loading && count === 0 && (
        <p className="flex items-center justify-center gap-2 py-8 text-sm text-text-muted">
          <Icon name="Loader2" size={15} className="animate-spin" />
          Opening the conversation…
        </p>
      )}

      {!loading &&
        count === 0 &&
        (empty ?? (
          <div className="flex h-full flex-col items-center justify-center px-6 py-8 text-center">
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-surface-2 text-accent">
              <Icon name="MessagesSquare" size={20} />
            </span>
            <p className="mt-3 text-sm font-medium text-text">No messages yet.</p>
            <p className="mt-1 max-w-xs text-xs text-text-muted">
              Say hello, ask about a project, or describe what you&apos;re building. Replies land
              here  -  you can close the tab and come back to them.
            </p>
          </div>
        ))}

      {messages.map((m) => {
        const mine = m.sender === perspective;
        return (
          <motion.div
            key={m.id}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            className={cn("flex items-end gap-2", mine ? "justify-end" : "justify-start")}
          >
            {!mine && counterpartAvatar}
            <div
              className={cn(
                "max-w-[80%] rounded-2xl px-3.5 py-2.5 text-sm",
                mine
                  ? "rounded-br-md bg-accent text-accent-contrast"
                  : "rounded-bl-md border border-border bg-surface-2 text-text",
              )}
            >
              {/* Authored by someone else. Rendered as text, never as markup. */}
              <p className="whitespace-pre-wrap break-words">{m.body}</p>
              <time
                dateTime={m.created_at}
                className={cn(
                  "mt-1 block text-[11px]",
                  mine ? "text-accent-contrast/70" : "text-text-faint",
                )}
              >
                {new Date(m.created_at).toLocaleTimeString([], {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </time>
            </div>
          </motion.div>
        );
      })}

      <div ref={endRef} />
    </div>
  );
}
