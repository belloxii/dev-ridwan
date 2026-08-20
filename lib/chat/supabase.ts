/**
 * The visitor's Supabase client — browser side.
 *
 * Why the browser talks to Supabase directly: Vercel's serverless functions
 * can't hold a WebSocket open, so a route handler can't relay realtime. The
 * subscription has to live in the page. That makes RLS (see
 * `supabase/schema.sql`) the thing protecting one visitor's messages from
 * another, not our route handlers.
 *
 * The anon key is public by design — it identifies the project and grants
 * nothing on its own. The service role key is the one that must never appear
 * here; it lives in `lib/chat/server.ts`.
 */
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

/**
 * Read at module scope so Next inlines them into the client bundle at build
 * time. That has a consequence worth knowing on Vercel: these two must be set
 * *before* the build, not just at runtime, or the deployed bundle ships with
 * chat switched off.
 */
const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();

/**
 * Whether a chat backend exists at all.
 *
 * Both the server render and the browser evaluate this from the same inlined
 * literals, so it can gate rendering without risking a hydration mismatch.
 * When false, `ContactSection` keeps its demo form — the site must never imply
 * a message reached anyone.
 */
export const chatConfigured = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);

let client: SupabaseClient | null = null;

/** The shared browser client, or null when chat isn't configured. */
export function chatClient(): SupabaseClient | null {
  if (!SUPABASE_URL || !SUPABASE_ANON_KEY) return null;
  client ??= createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      // Completes the OAuth redirect on load, then strips `?code=` from the URL.
      detectSessionInUrl: true,
      // PKCE keeps the access token out of the URL and browser history. The
      // library exchanges the code for a session client-side, which is what
      // lets this work with no `@supabase/ssr` and no cookie plumbing.
      flowType: "pkce",
    },
    realtime: { params: { eventsPerSecond: 4 } },
  });
  return client;
}

/**
 * Starts Google sign-in.
 *
 * `redirectTo` must be listed under Authentication → URL Configuration →
 * Redirect URLs in the Supabase dashboard, or Google bounces back to the site
 * root with an error instead of a session.
 */
export async function signInWithGoogle(): Promise<{ error: string | null }> {
  const supabase = chatClient();
  if (!supabase) return { error: "Chat isn't configured on this site yet." };

  const { error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo: `${window.location.origin}/#contact`,
      // Only the profile basics. No Drive, no contacts, nothing to explain.
      scopes: "openid email profile",
    },
  });
  return { error: error?.message ?? null };
}
