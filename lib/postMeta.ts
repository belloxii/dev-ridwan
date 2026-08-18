import type { PostType } from "./types";

/** Visual identity per post type — label, icon, accent color class. */
export const POST_TYPE_META: Record<
  PostType,
  { label: string; icon: string; tone: string }
> = {
  launch: { label: "Project Launch", icon: "Rocket", tone: "text-accent bg-accent-soft" },
  building: { label: "Building Update", icon: "Hammer", tone: "text-amber bg-amber/10" },
  achievement: { label: "Achievement", icon: "Trophy", tone: "text-amber bg-amber/10" },
  learning: { label: "Learning", icon: "Brain", tone: "text-success bg-success-soft" },
  thought: { label: "Thought", icon: "Lightbulb", tone: "text-accent bg-accent-soft" },
  event: { label: "Event", icon: "Calendar", tone: "text-rose bg-rose/10" },
  announcement: { label: "Announcement", icon: "Megaphone", tone: "text-rose bg-rose/10" },
};

/**
 * Format an ISO date as a relative string ("3d", "2mo") relative to a
 * fixed reference date so server and client render identically (no
 * hydration mismatch, no Date.now()).
 *
 * Content is editable, so the input is not guaranteed to be ISO — anything
 * unparseable is passed through verbatim rather than rendered as "NaNy".
 */
const REFERENCE_DATE = new Date("2026-08-10T00:00:00Z");

export function relativeDate(iso: string): string {
  const then = new Date(iso).getTime();
  if (!Number.isFinite(then)) return iso.trim();
  const diff = REFERENCE_DATE.getTime() - then;
  const day = 86_400_000;
  const days = Math.max(0, Math.round(diff / day));
  if (days === 0) return "today";
  if (days === 1) return "1d";
  if (days < 7) return `${days}d`;
  if (days < 30) return `${Math.round(days / 7)}w`;
  if (days < 365) return `${Math.round(days / 30)}mo`;
  return `${Math.round(days / 365)}y`;
}

/** Human-readable full date, locale-independent for SSR stability. */
export function formatDate(iso: string): string {
  const d = new Date(iso);
  if (!Number.isFinite(d.getTime())) return iso.trim();
  const months = [
    "Jan", "Feb", "Mar", "Apr", "May", "Jun",
    "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
  ];
  return `${months[d.getUTCMonth()]} ${d.getUTCDate()}, ${d.getUTCFullYear()}`;
}
