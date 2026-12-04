import { achievements } from "@/data/achievements";
import { experience } from "@/data/experience";
import { journey } from "@/data/journey";
import { mediaItems } from "@/data/media";
import { posts } from "@/data/posts";
import { profile } from "@/data/profile";
import { projects } from "@/data/projects";
import { skills } from "@/data/skills";
import type { SiteContent } from "@/lib/types";

/**
 * The committed baseline for every content domain.
 *
 * `/me` never rewrites these files  -  it stores a partial override document and
 * the two are merged per request (see `lib/content/getContent.ts`). So this is
 * what a fresh clone renders, what an empty store renders, and what the site
 * falls back to if the store is unreachable.
 *
 * Edit these files directly if you'd rather keep content in version control.
 */
export const defaultContent: SiteContent = {
  profile,
  posts,
  projects,
  journey,
  experience,
  skills,
  achievements,
  media: mediaItems,
};
