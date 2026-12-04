"use client";

import { useState } from "react";

import { Icon } from "@/components/ui/Icon";
import { inputCls } from "@/components/ui/Field";
import { MAX_BODY } from "@/lib/chat/types";
import { cn } from "@/lib/cn";

/** Warn about the length limit only when it's actually in reach. */
const COUNTER_FROM = MAX_BODY - 200;

/**
 * What a visitor is told before they type. Real people's details end up in a real
 * database, so say so  -  and say it here, at the moment they're about to type,
 * rather than in a footer nobody reads.
 */
const VISITOR_NOTICE =
  "Your name, email and messages are stored so this conversation can be read and replied to.";

/**
 * The message box.
 *
 * Enter sends, Shift+Enter makes a newline  -  the convention every chat uses, and
 * the hint under the box says so rather than leaving people to guess.
 *
 * Uses `inputCls` from `components/ui/Field`, but not `Field` itself: a composer
 * has no room for a visible label, so the label here is screen-reader only.
 */
export function ChatComposer({
  onSend,
  sending,
  disabled,
  placeholder = "Write a message…",
  // `notice={null}` drops it  -  the owner replying in /me doesn't need to be told
  // about their own database. Omitting the prop keeps the visitor-facing default.
  notice = VISITOR_NOTICE,
}: {
  onSend: (body: string) => void | Promise<void>;
  sending: boolean;
  disabled?: boolean;
  placeholder?: string;
  notice?: React.ReactNode;
}) {
  const [value, setValue] = useState("");
  const trimmed = value.trim();
  const tooLong = trimmed.length > MAX_BODY;
  const canSend = trimmed.length > 0 && !tooLong && !sending && !disabled;

  const submit = async () => {
    if (!canSend) return;
    // Clear first: if the send fails the caller surfaces the error, and having
    // the text vanish and reappear is worse than losing a retry click.
    setValue("");
    await onSend(trimmed);
  };

  return (
    <div className="border-t border-border pt-3">
      <form
        onSubmit={(ev) => {
          ev.preventDefault();
          void submit();
        }}
        className="flex items-end gap-2"
      >
        <div className="min-w-0 flex-1">
          <label htmlFor="chat-body" className="sr-only">
            Your message
          </label>
          <textarea
            id="chat-body"
            value={value}
            onChange={(ev) => setValue(ev.target.value)}
            onKeyDown={(ev) => {
              if (ev.key === "Enter" && !ev.shiftKey) {
                ev.preventDefault();
                void submit();
              }
            }}
            rows={2}
            disabled={disabled}
            aria-invalid={tooLong}
            aria-describedby="chat-body-hint"
            className={cn(inputCls(tooLong), "resize-none disabled:opacity-60")}
            placeholder={placeholder}
          />
        </div>
        <button
          type="submit"
          disabled={!canSend}
          className="mb-0.5 inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full accent-gradient text-accent-contrast transition-opacity disabled:cursor-not-allowed disabled:opacity-40"
          aria-label="Send message"
        >
          <Icon name={sending ? "Loader2" : "Send"} size={16} className={cn(sending && "animate-spin")} />
        </button>
      </form>

      <p id="chat-body-hint" className="mt-2 text-[11px] leading-relaxed text-text-faint">
        Enter sends · Shift+Enter for a new line.
        {trimmed.length >= COUNTER_FROM && (
          <span className={cn("ml-1", tooLong && "text-rose")}>
            {trimmed.length}/{MAX_BODY}
          </span>
        )}
        {notice && (
          <>
            <br />
            {notice}
          </>
        )}
      </p>
    </div>
  );
}
