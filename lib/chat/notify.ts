/**
 * Tells the owner a visitor has written, over email and WhatsApp.
 *
 * Three rules, all of them deliberate:
 *
 *   1. **It never throws.** A visitor's message is committed before this runs.
 *      If Resend is down or a key is wrong, the message is still saved and still
 *      in `/me` — losing the ping is annoying, losing the message is not
 *      acceptable. Every failure is logged and swallowed.
 *   2. **It never carries the message body.** CallMeBot is an unofficial relay
 *      run by a third party, so the payload is a name and a pointer to `/me`.
 *      The email follows the same rule for consistency: read the message where
 *      it lives, not in an inbox you didn't choose.
 *   3. **It's debounced per thread.** Someone typing five short messages should
 *      ring the phone once, not five times.
 *
 * Either provider missing means that channel is skipped in silence. Both missing
 * means messages still save and still show up in `/me`.
 */
import { incrCounter } from "@/lib/content/store";
import { SITE_URL } from "@/lib/siteUrl";

/** One ping per thread per ten minutes. */
const DEBOUNCE_SECONDS = 10 * 60;

/** Long enough for a cold provider, short enough not to stall the response. */
const PROVIDER_TIMEOUT_MS = 5000;

const RESEND_API_KEY = process.env.RESEND_API_KEY?.trim();
const NOTIFY_EMAIL_TO = process.env.NOTIFY_EMAIL_TO?.trim();
/**
 * Resend's shared sender works with no domain setup, but only delivers to the
 * address that owns the Resend account — which is exactly who we're emailing.
 * Verify a domain and set this to `You <you@yourdomain>` to lift that.
 */
const NOTIFY_EMAIL_FROM = process.env.NOTIFY_EMAIL_FROM?.trim() || "Portfolio <onboarding@resend.dev>";

const CALLMEBOT_PHONE = process.env.CALLMEBOT_PHONE?.trim();
const CALLMEBOT_APIKEY = process.env.CALLMEBOT_APIKEY?.trim();

export interface NotifyInput {
  threadId: string;
  visitorName: string;
  /** Google-verified, or a self-declared guest. Said plainly in the email. */
  verified: boolean;
}

/** Which channels are configured. Surfaced in `/me` so silence is explainable. */
export function notifyStatus() {
  return {
    email: Boolean(RESEND_API_KEY && NOTIFY_EMAIL_TO),
    whatsapp: Boolean(CALLMEBOT_PHONE && CALLMEBOT_APIKEY),
  };
}

/**
 * Fire the pings. Awaited by the caller so a serverless invocation doesn't get
 * frozen mid-request, but it resolves regardless of what the providers do.
 */
export async function notifyOwner(input: NotifyInput): Promise<void> {
  try {
    // The counter's TTL is the debounce window: the first message in a window
    // returns 1, everything after it returns more, and the key expires on its own.
    const hits = await incrCounter(`chat:notify:${input.threadId}`, DEBOUNCE_SECONDS);
    if (hits > 1) return;
  } catch {
    // A broken counter must not silence notifications — ping and move on.
  }

  const who = `${input.visitorName}${input.verified ? "" : " (unverified guest)"}`;
  await Promise.allSettled([sendEmail(who), sendWhatsApp(who)]);
}

async function sendEmail(who: string): Promise<void> {
  if (!RESEND_API_KEY || !NOTIFY_EMAIL_TO) return;

  const inbox = `${SITE_URL}/me`;
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: NOTIFY_EMAIL_FROM,
        to: [NOTIFY_EMAIL_TO],
        subject: `New chat message from ${who}`,
        // Plain text only. No body, no tracking pixel, nothing to render.
        text: `${who} started or continued a conversation on your site.\n\nRead and reply in your inbox: ${inbox}\n\nThe message itself is not included in this email — open the inbox to read it.`,
      }),
      signal: AbortSignal.timeout(PROVIDER_TIMEOUT_MS),
    });
    if (!res.ok) {
      console.warn(`[chat] Resend refused the notification: ${res.status} ${await res.text()}`);
    }
  } catch (err) {
    console.warn(`[chat] Resend notification failed: ${(err as Error).message}`);
  }
}

async function sendWhatsApp(who: string): Promise<void> {
  if (!CALLMEBOT_PHONE || !CALLMEBOT_APIKEY) return;

  const url = new URL("https://api.callmebot.com/whatsapp.php");
  url.searchParams.set("phone", CALLMEBOT_PHONE);
  url.searchParams.set("apikey", CALLMEBOT_APIKEY);
  url.searchParams.set("text", `New message from ${who} — open ${SITE_URL}/me to reply.`);

  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(PROVIDER_TIMEOUT_MS) });
    if (!res.ok) {
      console.warn(`[chat] CallMeBot refused the notification: ${res.status}`);
    }
  } catch (err) {
    console.warn(`[chat] CallMeBot notification failed: ${(err as Error).message}`);
  }
}
