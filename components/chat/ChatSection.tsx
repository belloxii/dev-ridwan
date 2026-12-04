"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { RealtimeChannel, Session } from "@supabase/supabase-js";

import { ChatComposer } from "@/components/chat/ChatComposer";
import { ChatThread } from "@/components/chat/ChatThread";
import { SignInPanel } from "@/components/chat/SignInPanel";
import { useContent } from "@/components/providers/ContentProvider";
import { Avatar } from "@/components/ui/Avatar";
import { Icon } from "@/components/ui/Icon";
import { chatClient, signInWithGoogle } from "@/lib/chat/supabase";
import {
  GUEST_TOKEN_HEADER,
  mergeMessages,
  type ChatMessage,
  type ChatThread as Thread,
} from "@/lib/chat/types";

/** Where a guest's claim on their thread lives between visits. */
const GUEST_KEY = "chat-guest-token";

/** How often a guest checks for replies. Signed-in visitors don't poll at all. */
const POLL_MS = 5000;

function readGuestToken(): string | null {
  try {
    return window.localStorage.getItem(GUEST_KEY);
  } catch {
    // Private mode with storage blocked: the conversation works, it just won't
    // survive a reload.
    return null;
  }
}

function writeGuestToken(token: string | null) {
  try {
    if (token) window.localStorage.setItem(GUEST_KEY, token);
    else window.localStorage.removeItem(GUEST_KEY);
  } catch {
    /* nothing to do  -  see above */
  }
}

/**
 * The live chat that replaces the contact form once Supabase is configured.
 *
 * Two identities, one send path, two receive paths:
 *
 *   Signed in (Google)  sends through our API, receives over a Supabase realtime
 *                       subscription  -  genuinely instant.
 *   Guest               sends through our API, polls every few seconds. They have
 *                       no `auth.uid()`, so no RLS policy can match them and no
 *                       subscription is possible.
 *
 * Sends go through our own route for both, even though a signed-in visitor could
 * insert straight into Postgres under RLS. That's a deliberate departure from the
 * original sketch: the insert is also what triggers the owner's email and
 * WhatsApp ping, and a browser writing directly to the database can't ping
 * anybody. Realtime is for *receiving*, which is where it's visible anyway.
 */
export function ChatSection() {
  const { profile } = useContent();
  const supabase = useMemo(() => chatClient(), []);

  const [authReady, setAuthReady] = useState(false);
  const [session, setSession] = useState<Session | null>(null);
  const [thread, setThread] = useState<Thread | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loading, setLoading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  /** Highest message id seen, so a poll only asks for what's new. */
  const lastIdRef = useRef(0);
  const absorb = useCallback((incoming: ChatMessage[]) => {
    setMessages((prev) => {
      const next = mergeMessages(prev, incoming);
      lastIdRef.current = next.length ? next[next.length - 1].id : 0;
      return next;
    });
  }, []);

  /**
   * Credentials for our API. Prefers the Supabase session and falls back to the
   * guest token, so one helper covers both kinds of visitor  -  and the token is
   * fetched fresh each time rather than captured, which keeps a refresh from
   * leaving a stale bearer behind.
   */
  const authHeaders = useCallback(async (): Promise<Record<string, string>> => {
    const headers: Record<string, string> = { "Content-Type": "application/json" };
    const current = supabase ? (await supabase.auth.getSession()).data.session : null;
    if (current) {
      headers.Authorization = `Bearer ${current.access_token}`;
      return headers;
    }
    const token = readGuestToken();
    if (token) headers[GUEST_TOKEN_HEADER] = token;
    return headers;
  }, [supabase]);

  /* ------------------------------ auth state ------------------------------ */
  useEffect(() => {
    if (!supabase) {
      setAuthReady(true);
      return;
    }
    let alive = true;

    supabase.auth.getSession().then(({ data }) => {
      if (!alive) return;
      setSession(data.session);
      setAuthReady(true);
    });

    // Fires when the OAuth redirect is processed on load, and on sign-out.
    const { data: sub } = supabase.auth.onAuthStateChange((_event, next) => {
      if (alive) setSession(next);
    });

    return () => {
      alive = false;
      sub.subscription.unsubscribe();
    };
  }, [supabase]);

  /* -------------------------- open the conversation ----------------------- */
  const userId = session?.user.id ?? null;

  useEffect(() => {
    if (!authReady) return;

    // Nothing to open: no Supabase session and no remembered guest token.
    if (!userId && !readGuestToken()) {
      setThread(null);
      setMessages([]);
      lastIdRef.current = 0;
      return;
    }

    let alive = true;
    setLoading(true);
    setError(null);

    (async () => {
      try {
        const res = await fetch("/api/chat/thread", {
          method: "POST",
          headers: await authHeaders(),
          body: "{}",
        });
        const data = await res.json().catch(() => null);
        if (!alive) return;

        if (!res.ok) {
          // A guest token that no longer resolves is stale, not a failure  - 
          // forget it and fall back to the start panel.
          if (res.status === 404) {
            writeGuestToken(null);
            setThread(null);
            setMessages([]);
            return;
          }
          setError(data?.error ?? "Could not open the conversation.");
          return;
        }

        setThread(data.thread as Thread);
        setMessages([]);
        lastIdRef.current = 0;
        absorb((data.messages ?? []) as ChatMessage[]);
      } catch {
        if (alive) setError("Could not reach the chat. Check your connection and try again.");
      } finally {
        if (alive) setLoading(false);
      }
    })();

    return () => {
      alive = false;
    };
  }, [authReady, userId, authHeaders, absorb]);

  /* ------------------------------- realtime ------------------------------- */
  useEffect(() => {
    if (!supabase || !thread || !userId) return;

    // Named per thread so React's development double-invoke tears the first
    // subscription down before the second goes up.
    const channel: RealtimeChannel = supabase
      .channel(`chat:${thread.id}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "messages",
          filter: `thread_id=eq.${thread.id}`,
        },
        (payload) => absorb([payload.new as ChatMessage]),
      )
      .subscribe();

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [supabase, thread, userId, absorb]);

  /* -------------------------------- polling ------------------------------- */
  useEffect(() => {
    // Signed-in visitors have realtime; polling as well would be waste.
    if (!thread || userId) return;

    let alive = true;
    const tick = async () => {
      try {
        const res = await fetch(
          `/api/chat/messages?threadId=${encodeURIComponent(thread.id)}&after=${lastIdRef.current}`,
          { headers: await authHeaders() },
        );
        if (!res.ok || !alive) return;
        const data = await res.json().catch(() => null);
        if (alive && data?.messages) absorb(data.messages as ChatMessage[]);
      } catch {
        // A dropped poll is not worth reporting; the next one is 5s away.
      }
    };

    const id = setInterval(tick, POLL_MS);
    return () => {
      alive = false;
      clearInterval(id);
    };
  }, [thread, userId, authHeaders, absorb]);

  /* -------------------------------- actions ------------------------------- */
  const startGoogle = async () => {
    setBusy(true);
    setError(null);
    const { error: signInError } = await signInWithGoogle();
    if (signInError) {
      setError(signInError);
      setBusy(false);
    }
    // On success the browser navigates to Google, so there's nothing to reset.
  };

  const startGuest = async (name: string, email: string) => {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/chat/thread", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        setError(data?.error ?? "Could not start the conversation.");
        return;
      }
      writeGuestToken(data.guestToken as string);
      setThread(data.thread as Thread);
      setMessages([]);
      lastIdRef.current = 0;
    } catch {
      setError("Could not reach the chat. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  };

  const send = async (body: string) => {
    if (!thread) return;
    setSending(true);
    setError(null);
    try {
      const res = await fetch("/api/chat/messages", {
        method: "POST",
        headers: await authHeaders(),
        body: JSON.stringify({ threadId: thread.id, body }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        setError(data?.error ?? "That message didn't send.");
        return;
      }
      absorb([data.message as ChatMessage]);
    } catch {
      setError("That message didn't send  -  check your connection.");
    } finally {
      setSending(false);
    }
  };

  const leave = async () => {
    if (supabase && session) await supabase.auth.signOut();
    writeGuestToken(null);
    setThread(null);
    setMessages([]);
    lastIdRef.current = 0;
    setError(null);
  };

  /* -------------------------------- render -------------------------------- */
  if (!authReady) {
    return (
      <div className="flex h-[26rem] items-center justify-center rounded-2xl border border-border bg-surface-2/40">
        <Icon name="Loader2" size={18} className="animate-spin text-text-muted" />
      </div>
    );
  }

  if (!thread) {
    return <SignInPanel onGoogle={startGoogle} onGuest={startGuest} busy={busy} error={error} />;
  }

  return (
    <div className="flex h-[30rem] max-h-[75vh] flex-col rounded-2xl border border-border bg-surface-2/40 p-3 sm:p-4">
      <div className="flex items-center justify-between gap-3 border-b border-border pb-3">
        <div className="flex min-w-0 items-center gap-2">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-surface text-accent">
            <Icon name={session ? "ShieldCheck" : "UserRound"} size={15} />
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-text">{thread.visitor_name}</p>
            <p className="truncate text-[11px] text-text-faint">
              {session ? "Signed in with Google" : "Guest  -  email not verified"}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => void leave()}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-border bg-surface px-3 py-1.5 text-xs font-medium text-text-muted transition-colors hover:text-text"
        >
          <Icon name="LogOut" size={13} />
          {session ? "Sign out" : "Leave"}
        </button>
      </div>

      <ChatThread
        messages={messages}
        loading={loading}
        perspective="visitor"
        counterpartAvatar={
          <Avatar src={profile.avatar} alt={profile.name} size={28} className="shrink-0 ring-0" />
        }
      />

      {error && (
        <p className="mb-2 flex items-start gap-1.5 rounded-xl border border-rose/30 bg-rose/10 px-3 py-2 text-xs text-rose" role="alert">
          <Icon name="Circle" size={11} className="mt-0.5 shrink-0 fill-current" />
          {error}
        </p>
      )}

      <ChatComposer onSend={send} sending={sending} />
    </div>
  );
}
