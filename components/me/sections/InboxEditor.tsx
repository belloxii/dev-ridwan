"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { ChatComposer } from "@/components/chat/ChatComposer";
import { ChatThread } from "@/components/chat/ChatThread";
import { Icon } from "@/components/ui/Icon";
import { mergeMessages, type ChatMessage, type ChatThread as Thread } from "@/lib/chat/types";
import { cn } from "@/lib/cn";

import { SectionIntro } from "./Layout";

/** How often the inbox refreshes. The owner polls; see the note in the API route. */
const POLL_MS = 5000;

interface Status {
  ready: boolean;
  detail: string;
}

interface Notify {
  email: boolean;
  whatsapp: boolean;
}

/**
 * Relative time, for the thread list.
 *
 * `lib/postMeta.ts`'s `relativeDate` deliberately measures against a frozen
 * reference date so server and client render identically. That's right for
 * editable content and wrong here: these rows arrive by fetch, render only in the
 * browser, and "3m ago" has to mean three minutes ago.
 */
function ago(iso: string): string {
  const then = new Date(iso).getTime();
  if (!Number.isFinite(then)) return "";
  const secs = Math.max(0, Math.round((Date.now() - then) / 1000));
  if (secs < 60) return "just now";
  const mins = Math.round(secs / 60);
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.round(hours / 24);
  if (days < 30) return `${days}d ago`;
  return new Date(then).toLocaleDateString();
}

/**
 * The chat inbox  -  conversations from the public site, and replies to them.
 *
 * A sibling of the eight content editors rather than a ninth one: messages aren't
 * site content, so they never enter the overrides document, the `normalize`
 * pipeline, or the save bar. Everything here is immediate  -  a reply is sent when
 * you press Enter, not when you press Save  -  which is why this section has no
 * dirty state of its own.
 *
 * Refreshes every five seconds rather than holding a socket. The reason is in
 * `app/api/me/chat/route.ts`: the PIN session has no subject, so there's no
 * Supabase JWT to subscribe with. The email and WhatsApp pings are what actually
 * get your attention; this is what you land on afterwards.
 */
export function InboxEditor() {
  const [status, setStatus] = useState<Status | null>(null);
  const [notify, setNotify] = useState<Notify | null>(null);
  const [threads, setThreads] = useState<Thread[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);

  const [loadingThreads, setLoadingThreads] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [sending, setSending] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  /** Highest id in the open conversation, so a poll only asks for what's new. */
  const lastIdRef = useRef(0);
  const absorb = useCallback((incoming: ChatMessage[]) => {
    setMessages((prev) => {
      const next = mergeMessages(prev, incoming);
      lastIdRef.current = next.length ? next[next.length - 1].id : 0;
      return next;
    });
  }, []);

  const active = threads.find((t) => t.id === activeId) ?? null;

  /* ------------------------------ thread list ----------------------------- */
  const loadThreads = useCallback(async (): Promise<void> => {
    try {
      const res = await fetch("/api/me/chat");
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        setError(data?.error ?? "Could not read the inbox.");
        return;
      }
      setStatus(data.status as Status);
      setNotify(data.notify as Notify);
      setThreads((data.threads ?? []) as Thread[]);
      setError(null);
    } catch {
      setError("Could not reach the inbox. Check your connection.");
    }
  }, []);

  useEffect(() => {
    void loadThreads().finally(() => setLoadingThreads(false));
  }, [loadThreads]);

  /* --------------------------- open a conversation ------------------------ */
  const markRead = useCallback(async (threadId: string) => {
    // Optimistic: the badge should clear the instant it's opened, and a failed
    // PATCH only means it comes back on the next refresh.
    setThreads((prev) =>
      prev.map((t) => (t.id === threadId ? { ...t, owner_unread: 0 } : t)),
    );
    try {
      await fetch("/api/me/chat", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ threadId }),
      });
    } catch {
      /* The badge is cosmetic; nothing to recover. */
    }
  }, []);

  const open = useCallback(
    async (threadId: string) => {
      setActiveId(threadId);
      setMessages([]);
      lastIdRef.current = 0;
      setLoadingMessages(true);
      setError(null);
      try {
        const res = await fetch(`/api/me/chat?threadId=${encodeURIComponent(threadId)}`);
        const data = await res.json().catch(() => null);
        if (!res.ok) {
          setError(data?.error ?? "Could not open that conversation.");
          return;
        }
        absorb((data.messages ?? []) as ChatMessage[]);
        void markRead(threadId);
      } catch {
        setError("Could not reach the inbox. Check your connection.");
      } finally {
        setLoadingMessages(false);
      }
    },
    [absorb, markRead],
  );

  /* -------------------------------- polling ------------------------------- */
  useEffect(() => {
    let alive = true;

    const tick = async () => {
      if (!alive) return;
      await loadThreads();
      if (!alive || !activeId) return;
      try {
        const res = await fetch(
          `/api/me/chat?threadId=${encodeURIComponent(activeId)}&after=${lastIdRef.current}`,
        );
        if (!res.ok || !alive) return;
        const data = await res.json().catch(() => null);
        const incoming = (data?.messages ?? []) as ChatMessage[];
        if (!alive || incoming.length === 0) return;
        absorb(incoming);
        // Reading it as it arrives is still reading it.
        if (incoming.some((m) => m.sender === "visitor")) void markRead(activeId);
      } catch {
        // A dropped poll isn't worth reporting; the next one is five seconds away.
      }
    };

    const id = setInterval(tick, POLL_MS);
    return () => {
      alive = false;
      clearInterval(id);
    };
  }, [activeId, loadThreads, absorb, markRead]);

  /* -------------------------------- actions ------------------------------- */
  const reply = async (body: string) => {
    if (!activeId) return;
    setSending(true);
    setError(null);
    try {
      const res = await fetch("/api/me/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ threadId: activeId, body }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        setError(data?.error ?? "That reply didn't send.");
        return;
      }
      absorb([data.message as ChatMessage]);
      setThreads((prev) =>
        prev.map((t) => (t.id === activeId ? { ...t, owner_unread: 0 } : t)),
      );
    } catch {
      setError("That reply didn't send  -  check your connection.");
    } finally {
      setSending(false);
    }
  };

  const remove = async (thread: Thread) => {
    const ok = window.confirm(
      `Delete the conversation with ${thread.visitor_name}? Their messages and your replies go with it, and this can't be undone.`,
    );
    if (!ok) return;

    setDeleting(true);
    setError(null);
    try {
      const res = await fetch(`/api/me/chat?threadId=${encodeURIComponent(thread.id)}`, {
        method: "DELETE",
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        setError(data?.error ?? "Could not delete that conversation.");
        return;
      }
      setThreads((prev) => prev.filter((t) => t.id !== thread.id));
      if (activeId === thread.id) {
        setActiveId(null);
        setMessages([]);
        lastIdRef.current = 0;
      }
    } catch {
      setError("Could not reach the inbox. Check your connection.");
    } finally {
      setDeleting(false);
    }
  };

  /* -------------------------------- render -------------------------------- */
  const unread = threads.reduce((sum, t) => sum + (t.owner_unread > 0 ? 1 : 0), 0);

  return (
    <div>
      <SectionIntro title="Inbox">
        Conversations from the contact section of the public site. Replies send immediately  - 
        there&apos;s nothing here to save.
      </SectionIntro>

      <ConfigNotice status={status} notify={notify} loading={loadingThreads} />

      {error && (
        <p
          role="alert"
          className="mb-4 flex items-start gap-1.5 rounded-xl border border-rose/30 bg-rose/10 px-3 py-2 text-sm text-rose"
        >
          <Icon name="Circle" size={11} className="mt-1 shrink-0 fill-current" />
          {error}
        </p>
      )}

      {status?.ready && (
        <div className="grid gap-4 lg:grid-cols-[minmax(0,17rem)_1fr]">
          {/* Thread list */}
          <div className="min-w-0">
            <div className="mb-2 flex items-center justify-between gap-2">
              <p className="text-xs font-semibold uppercase tracking-wide text-text-faint">
                {threads.length} {threads.length === 1 ? "conversation" : "conversations"}
                {unread > 0 && <span className="ml-1 text-accent">· {unread} unread</span>}
              </p>
              <button
                type="button"
                onClick={() => void loadThreads()}
                className="inline-flex items-center gap-1 rounded-full border border-border bg-surface px-2.5 py-1 text-xs font-medium text-text-muted transition-colors hover:text-text"
              >
                <Icon name="RefreshCw" size={12} /> Refresh
              </button>
            </div>

            {loadingThreads ? (
              <p className="flex items-center gap-2 rounded-xl border border-border bg-surface-2/40 px-3 py-8 text-sm text-text-muted">
                <Icon name="Loader2" size={15} className="animate-spin" /> Loading conversations…
              </p>
            ) : threads.length === 0 ? (
              <div className="rounded-xl border border-border bg-surface-2/40 px-4 py-8 text-center">
                <span className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-surface text-text-muted">
                  <Icon name="Inbox" size={18} />
                </span>
                <p className="mt-2 text-sm font-medium text-text">No conversations yet.</p>
                <p className="mt-1 text-xs text-text-muted">
                  They&apos;ll appear here the moment someone writes from the contact section.
                </p>
              </div>
            ) : (
              <ul className="max-h-[30rem] space-y-1.5 overflow-y-auto pr-1">
                {threads.map((thread) => (
                  <li key={thread.id}>
                    <button
                      type="button"
                      onClick={() => void open(thread.id)}
                      aria-current={thread.id === activeId ? "true" : undefined}
                      className={cn(
                        "flex w-full items-start gap-2.5 rounded-xl border p-2.5 text-left transition-colors",
                        thread.id === activeId
                          ? "border-accent/40 bg-accent-soft"
                          : "border-border bg-surface-2/40 hover:border-accent/30",
                      )}
                    >
                      <VisitorAvatar thread={thread} size={32} />
                      <span className="min-w-0 flex-1">
                        <span className="flex items-center gap-1.5">
                          <span className="truncate text-sm font-medium text-text">
                            {thread.visitor_name}
                          </span>
                          {thread.owner_unread > 0 && (
                            <span className="shrink-0 rounded-full bg-accent px-1.5 py-0.5 text-[10px] font-bold leading-none text-accent-contrast">
                              {thread.owner_unread}
                            </span>
                          )}
                        </span>
                        <span className="mt-0.5 block truncate text-xs text-text-muted">
                          {thread.visitor_email}
                        </span>
                        <span className="mt-1 flex items-center gap-1.5 text-[11px] text-text-faint">
                          <Icon
                            name={thread.verified ? "ShieldCheck" : "UserRound"}
                            size={11}
                          />
                          {thread.verified ? "Google" : "Unverified"}
                          <span aria-hidden>·</span>
                          {ago(thread.last_message_at)}
                        </span>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Conversation */}
          <div className="min-w-0">
            {active ? (
              <div className="flex h-[34rem] max-h-[80vh] flex-col rounded-2xl border border-border bg-surface-2/40 p-3 sm:p-4">
                <div className="flex items-start justify-between gap-3 border-b border-border pb-3">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <VisitorAvatar thread={active} size={36} />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-text">
                        {active.visitor_name}
                      </p>
                      <a
                        href={`mailto:${active.visitor_email}`}
                        className="truncate text-xs text-text-muted underline decoration-border underline-offset-2 hover:text-text"
                      >
                        {active.visitor_email}
                      </a>
                      <p className="mt-0.5 flex items-center gap-1.5 text-[11px] text-text-faint">
                        <Icon name={active.verified ? "ShieldCheck" : "UserRound"} size={11} />
                        {active.verified
                          ? "Email verified by Google"
                          : "Email not verified  -  they typed it in"}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => void remove(active)}
                    disabled={deleting}
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-border bg-surface px-3 py-1.5 text-xs font-medium text-text-muted transition-colors hover:border-rose/40 hover:text-rose disabled:opacity-50"
                  >
                    <Icon name={deleting ? "Loader2" : "Trash2"} size={13} className={cn(deleting && "animate-spin")} />
                    Delete
                  </button>
                </div>

                <ChatThread
                  messages={messages}
                  loading={loadingMessages}
                  perspective="owner"
                  counterpartAvatar={<VisitorAvatar thread={active} size={28} />}
                  empty={
                    <p className="py-8 text-center text-sm text-text-muted">
                      They started a conversation but haven&apos;t written anything yet.
                    </p>
                  }
                />

                <ChatComposer
                  onSend={reply}
                  sending={sending}
                  placeholder={`Reply to ${active.visitor_name.split(" ")[0]}…`}
                  notice={null}
                />
              </div>
            ) : (
              <div className="flex h-[34rem] max-h-[80vh] flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-surface-2/30 p-6 text-center">
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-surface text-text-muted">
                  <Icon name="MessagesSquare" size={22} />
                </span>
                <p className="mt-3 text-sm font-medium text-text">Pick a conversation</p>
                <p className="mt-1 max-w-xs text-sm text-text-muted">
                  Choose someone on the left to read what they wrote and reply. New messages
                  arrive here within about five seconds.
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

/* ------------------------------ visitor avatar ----------------------------- */

/**
 * A visitor's picture, or their initial.
 *
 * A plain `<img>`, not `next/image`: Google serves these from
 * `lh3.googleusercontent.com`, which isn't in `next.config.ts`'s `remotePatterns`,
 * and next/image throws on an unlisted host at runtime. Adding Google to the
 * allowlist would route strangers' avatar URLs through our own optimizer, which is
 * a worse trade than an unoptimized 36px image behind a PIN gate.
 */
function VisitorAvatar({ thread, size }: { thread: Thread; size: number }) {
  const initial = thread.visitor_name.trim().charAt(0).toUpperCase() || "?";

  if (!thread.avatar_url) {
    return (
      <span
        aria-hidden
        style={{ width: size, height: size }}
        className="flex shrink-0 items-center justify-center rounded-full bg-accent-soft text-xs font-semibold text-accent"
      >
        {initial}
      </span>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element -- remote host isn't in next.config.ts's remotePatterns; see above
    <img
      src={thread.avatar_url}
      alt=""
      width={size}
      height={size}
      style={{ width: size, height: size }}
      referrerPolicy="no-referrer"
      className="shrink-0 rounded-full object-cover"
    />
  );
}

/* ------------------------------ config notice ----------------------------- */

/**
 * Why the inbox is empty, when it is.
 *
 * An unconfigured chat isn't an error  -  the public site falls back to its demo
 * form and carries on  -  but a silent empty list would be indistinguishable from
 * "nobody has written". So name the missing variable, and say plainly which
 * notification channels are live.
 */
function ConfigNotice({
  status,
  notify,
  loading,
}: {
  status: Status | null;
  notify: Notify | null;
  loading: boolean;
}) {
  if (loading || !status) return null;

  if (!status.ready) {
    return (
      <div className="mb-4 rounded-2xl border border-amber/30 bg-amber/10 p-4">
        <p className="flex items-center gap-1.5 text-sm font-semibold text-text">
          <Icon name="Circle" size={11} className="fill-current text-amber" />
          Chat isn&apos;t set up yet
        </p>
        <p className="mt-1 text-sm text-text-muted">
          {status.detail} Until Supabase is configured, the contact section on the public site
          shows its demo form, which tells visitors plainly that nothing is sent. The README has
          the setup steps.
        </p>
      </div>
    );
  }

  const channels: string[] = [];
  if (notify?.email) channels.push("email");
  if (notify?.whatsapp) channels.push("WhatsApp");

  return (
    <p className="mb-4 flex flex-wrap items-center gap-1.5 text-xs text-text-faint">
      <Icon name="Circle" size={9} className="fill-current text-success" />
      {status.detail}
      {channels.length > 0 ? (
        <span className="text-text-muted">
          You&apos;re pinged by {channels.join(" and ")}  -  once per conversation every 10
          minutes, without the message text.
        </span>
      ) : (
        <span className="text-text-muted">
          No notifications are configured, so messages wait here until you look. Set{" "}
          <code className="text-text">RESEND_API_KEY</code> or{" "}
          <code className="text-text">CALLMEBOT_APIKEY</code> to change that.
        </span>
      )}
    </p>
  );
}
