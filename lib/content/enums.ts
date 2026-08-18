/**
 * The closed sets of values behind every union type in `lib/types.ts`.
 *
 * Declared once, in a module with no other imports, so both sides can use them:
 * `normalize.ts` clamps stored values to these lists, and the `/me` editor
 * renders them as `<select>` options. A new variant is added here and picked up
 * in both places at once.
 */
import type {
  AchievementKind,
  MediaType,
  PostType,
  ProjectCategory,
  ProjectStatus,
} from "@/lib/types";

export const POST_TYPES = [
  "launch",
  "building",
  "achievement",
  "learning",
  "thought",
  "event",
  "announcement",
] as const satisfies readonly PostType[];

export const POST_VISUALS = ["text", "image", "project"] as const;

export const PROJECT_STATUSES = [
  "building",
  "launched",
  "idea",
  "exploring",
] as const satisfies readonly ProjectStatus[];

export const PROJECT_CATEGORIES = [
  "Product",
  "Web App",
  "AI",
  "Web3",
  "Experiment",
] as const satisfies readonly ProjectCategory[];

export const EXPERIENCE_TYPES = ["work", "community", "learning", "personal"] as const;

export const ACHIEVEMENT_KINDS = [
  "hackathon",
  "program",
  "award",
  "certification",
  "community",
  "product",
  "speaking",
] as const satisfies readonly AchievementKind[];

export const MEDIA_TYPES = [
  "screenshot",
  "photo",
  "certificate",
  "demo",
  "video",
  "presentation",
] as const satisfies readonly MediaType[];

/** Grouped for convenience when wiring select fields. */
export const ENUMS = {
  postType: POST_TYPES,
  postVisual: POST_VISUALS,
  projectStatus: PROJECT_STATUSES,
  projectCategory: PROJECT_CATEGORIES,
  experienceType: EXPERIENCE_TYPES,
  achievementKind: ACHIEVEMENT_KINDS,
  mediaType: MEDIA_TYPES,
} as const;
