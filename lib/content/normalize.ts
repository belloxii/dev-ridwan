/**
 * The trust boundary between stored JSON and the rendered site.
 *
 * Everything the store hands back is untyped input: it was written by the
 * editor, but it could also have been hand-edited, half-written, or left over
 * from an older shape. These functions coerce it into exactly the declared
 * types — filling what's missing, dropping what isn't recognised, and clamping
 * enums to their unions — so a malformed document degrades to defaults instead
 * of throwing somewhere deep in a component.
 *
 * Deliberately hand-written rather than schema-library-driven: it keeps the
 * dependency count at zero and the failure mode obvious.
 */
import { defaultContent } from "./defaults";
import {
  ACHIEVEMENT_KINDS,
  EXPERIENCE_TYPES,
  MEDIA_TYPES,
  POST_TYPES,
  POST_VISUALS,
  PROJECT_CATEGORIES,
  PROJECT_STATUSES,
} from "./enums";
import { slugify } from "@/lib/slugify";
import { PLACEHOLDER_IMAGE } from "./placeholder";
import type {
  Achievement,
  ExperienceEntry,
  JourneyMilestone,
  MediaItem,
  NowItem,
  Overrides,
  Post,
  PostImage,
  Profile,
  Project,
  ProjectCategory,
  ProjectGalleryItem,
  ProjectLink,
  SiteContent,
  SkillCluster,
  SocialLink,
} from "@/lib/types";

/* ------------------------------- primitives ------------------------------- */

const str = (value: unknown, fallback = ""): string => (typeof value === "string" ? value : fallback);

const num = (value: unknown, fallback = 0): number =>
  typeof value === "number" && Number.isFinite(value) ? value : fallback;

const bool = (value: unknown, fallback = false): boolean =>
  typeof value === "boolean" ? value : fallback;

/** Optional strings collapse blank input to `undefined` so `x && <X/>` works. */
const optionalStr = (value: unknown): string | undefined => {
  const text = typeof value === "string" ? value.trim() : "";
  return text ? text : undefined;
};

const optionalBool = (value: unknown): boolean | undefined =>
  typeof value === "boolean" ? value || undefined : undefined;

/**
 * `next/image` throws on an empty `src`, so any required image field that has
 * been cleared in the editor resolves to a neutral placeholder tile instead of
 * crashing the page that renders it.
 */
const imageSrc = (value: unknown, fallback: string = PLACEHOLDER_IMAGE): string => {
  const text = typeof value === "string" ? value.trim() : "";
  return text || fallback || PLACEHOLDER_IMAGE;
};

const strings = (value: unknown): string[] =>
  Array.isArray(value) ? value.filter((item): item is string => typeof item === "string") : [];

const items = (value: unknown): unknown[] => (Array.isArray(value) ? value : []);

const record = (value: unknown): Record<string, unknown> =>
  value && typeof value === "object" && !Array.isArray(value) ? (value as Record<string, unknown>) : {};

const oneOf = <T extends string>(value: unknown, allowed: readonly T[], fallback: T): T =>
  typeof value === "string" && (allowed as readonly string[]).includes(value) ? (value as T) : fallback;

/** Keeps a list of enum values, dropping anything unrecognised. */
const manyOf = <T extends string>(value: unknown, allowed: readonly T[]): T[] =>
  strings(value).filter((item): item is T => (allowed as readonly string[]).includes(item));

/**
 * Guarantees a usable, unique identifier. Derived from the entry's own title
 * when possible and from its position otherwise — never from `Date.now()` or
 * `Math.random()`, which would break this project's SSR stability rule.
 */
function identifier(raw: unknown, fallbackSource: string, index: number, taken: Set<string>): string {
  const base =
    slugify(str(raw)) || slugify(fallbackSource) || `item-${index + 1}`;
  let candidate = base;
  let suffix = 2;
  while (taken.has(candidate)) candidate = `${base}-${suffix++}`;
  taken.add(candidate);
  return candidate;
}

/* -------------------------------- profile --------------------------------- */

function normalizeProfile(raw: unknown, base: Profile): Profile {
  const value = record(raw);
  const stats = record(value.stats);
  const contact = record(value.contact);
  const baseContact = base.contact;

  return {
    name: str(value.name, base.name),
    handle: str(value.handle, base.handle),
    headline: str(value.headline, base.headline),
    location: str(value.location, base.location),
    locationFlag: str(value.locationFlag, base.locationFlag),
    status: str(value.status, base.status),
    statusLive: bool(value.statusLive, base.statusLive),
    bio: str(value.bio, base.bio),
    longBio: str(value.longBio, base.longBio),
    avatar: imageSrc(value.avatar, base.avatar),
    cover: imageSrc(value.cover, base.cover),
    avatarAlt: str(value.avatarAlt, base.avatarAlt),
    stats: {
      projects: num(stats.projects, base.stats.projects),
      products: num(stats.products, base.stats.products),
      collaborations: num(stats.collaborations, base.stats.collaborations),
      hackathons: num(stats.hackathons, base.stats.hackathons),
      yearsBuilding: str(stats.yearsBuilding, base.stats.yearsBuilding),
    },
    now: "now" in value ? items(value.now).map(normalizeNowItem) : base.now,
    socials: "socials" in value ? items(value.socials).map(normalizeSocial) : base.socials,
    email: str(value.email, base.email),
    contact: {
      availability: str(contact.availability, baseContact.availability),
      responseTime: str(contact.responseTime, baseContact.responseTime),
      collaboration: str(contact.collaboration, baseContact.collaboration),
    },
    featuredProjectSlug: str(value.featuredProjectSlug, base.featuredProjectSlug),
    resumeUrl: optionalStr(value.resumeUrl) ?? base.resumeUrl,
    resumeLabel: optionalStr(value.resumeLabel) ?? base.resumeLabel,
  };
}

function normalizeNowItem(raw: unknown): NowItem {
  const value = record(raw);
  return {
    label: str(value.label),
    value: str(value.value),
    detail: optionalStr(value.detail),
    icon: str(value.icon, "Circle"),
  };
}

function normalizeSocial(raw: unknown): SocialLink {
  const value = record(raw);
  return {
    label: str(value.label),
    handle: str(value.handle),
    url: str(value.url, "#"),
    // "Link2", not "Link" — the icon map has no "Link", so that fallback
    // silently rendered a blank dot for any social saved without an icon.
    icon: str(value.icon, "Link2"),
  };
}

/* --------------------------------- posts ---------------------------------- */

function normalizePosts(raw: unknown, base: Post[]): Post[] {
  const taken = new Set<string>();
  return items(raw).map((entry, index) => {
    const value = record(entry);
    const fallbackAuthor = base[0];
    return {
      id: identifier(value.id, str(value.text).slice(0, 40), index, taken),
      type: oneOf(value.type, POST_TYPES, "thought"),
      author: str(value.author, fallbackAuthor?.author ?? ""),
      authorHandle: str(value.authorHandle, fallbackAuthor?.authorHandle ?? ""),
      authorAvatar: imageSrc(value.authorAvatar, fallbackAuthor?.authorAvatar ?? ""),
      date: str(value.date),
      projectSlug: optionalStr(value.projectSlug),
      text: str(value.text),
      images: "images" in value ? items(value.images).map(normalizePostImage) : undefined,
      tags: strings(value.tags),
      likes: Math.max(0, Math.round(num(value.likes))),
      comments: Math.max(0, Math.round(num(value.comments))),
      shares: Math.max(0, Math.round(num(value.shares))),
      visual: oneOf(value.visual, POST_VISUALS, "text"),
      featured: optionalBool(value.featured),
    };
  });
}

function normalizePostImage(raw: unknown): PostImage {
  const value = record(raw);
  const ratio = num(value.ratio, 0);
  return {
    src: imageSrc(value.src),
    alt: str(value.alt),
    ratio: ratio > 0 ? ratio : undefined,
  };
}

/* -------------------------------- projects -------------------------------- */

function normalizeProjects(raw: unknown): Project[] {
  const taken = new Set<string>();
  return items(raw)
    .map((entry, index) => {
      const value = record(entry);
      const name = str(value.name);
      const categories = manyOf(value.category, PROJECT_CATEGORIES);
      return {
        // A project without a usable slug would 404 its own detail page.
        slug: identifier(value.slug, name, index, taken),
        name,
        tagline: str(value.tagline),
        description: str(value.description),
        category: categories.length ? categories : ["Product" as ProjectCategory],
        status: oneOf(value.status, PROJECT_STATUSES, "building"),
        date: str(value.date),
        cover: imageSrc(value.cover),
        coverAlt: str(value.coverAlt, name ? `${name} cover image` : ""),
        problem: str(value.problem),
        solution: str(value.solution),
        role: str(value.role),
        tech: strings(value.tech),
        challenges: strings(value.challenges),
        results: strings(value.results),
        lessons: strings(value.lessons),
        gallery: items(value.gallery).map(normalizeGalleryItem),
        links: items(value.links).map(normalizeProjectLink),
        tags: strings(value.tags),
        featured: optionalBool(value.featured),
      };
    })
    // An unnamed project can't render a card or a heading; drop it rather than
    // showing an empty tile on the public site.
    .filter((project) => project.name.trim().length > 0);
}

function normalizeGalleryItem(raw: unknown): ProjectGalleryItem {
  const value = record(raw);
  return { src: imageSrc(value.src), alt: str(value.alt), caption: optionalStr(value.caption) };
}

function normalizeProjectLink(raw: unknown): ProjectLink {
  const value = record(raw);
  return { label: str(value.label, "Link"), url: str(value.url, "#"), icon: optionalStr(value.icon) };
}

/* -------------------------------- journey --------------------------------- */

function normalizeJourney(raw: unknown): JourneyMilestone[] {
  return items(raw).map((entry) => {
    const value = record(entry);
    return {
      year: str(value.year),
      title: str(value.title),
      description: str(value.description),
      projectSlug: optionalStr(value.projectSlug),
      image: optionalStr(value.image),
      imageAlt: optionalStr(value.imageAlt),
      tags: strings(value.tags),
      current: optionalBool(value.current),
    };
  });
}

/* ------------------------------- experience ------------------------------- */

function normalizeExperience(raw: unknown): ExperienceEntry[] {
  return items(raw).map((entry) => {
    const value = record(entry);
    return {
      organization: str(value.organization),
      role: str(value.role),
      period: str(value.period),
      type: oneOf(value.type, EXPERIENCE_TYPES, "work"),
      description: str(value.description),
      achievements: strings(value.achievements),
      skills: strings(value.skills),
      projectSlug: optionalStr(value.projectSlug),
      sample: optionalBool(value.sample),
    };
  });
}

/* --------------------------------- skills --------------------------------- */

function normalizeSkills(raw: unknown): SkillCluster[] {
  return items(raw).map((entry) => {
    const value = record(entry);
    return {
      name: str(value.name),
      icon: str(value.icon, "Wrench"),
      description: str(value.description),
      skills: strings(value.skills),
    };
  });
}

/* ------------------------------ achievements ------------------------------ */

function normalizeAchievements(raw: unknown): Achievement[] {
  const taken = new Set<string>();
  return items(raw).map((entry, index) => {
    const value = record(entry);
    const title = str(value.title);
    return {
      id: identifier(value.id, title, index, taken),
      kind: oneOf(value.kind, ACHIEVEMENT_KINDS, "award"),
      title,
      organization: str(value.organization),
      date: str(value.date),
      description: str(value.description),
      icon: str(value.icon, "Trophy"),
      url: optionalStr(value.url),
      sample: optionalBool(value.sample),
    };
  });
}

/* --------------------------------- media ---------------------------------- */

function normalizeMedia(raw: unknown): MediaItem[] {
  const taken = new Set<string>();
  return items(raw).map((entry, index) => {
    const value = record(entry);
    const title = str(value.title);
    const ratio = num(value.ratio, 0);
    return {
      id: identifier(value.id, title, index, taken),
      type: oneOf(value.type, MEDIA_TYPES, "screenshot"),
      title,
      caption: str(value.caption),
      src: imageSrc(value.src),
      // A zero or negative ratio would collapse the grid cell to nothing.
      ratio: ratio > 0 ? ratio : 16 / 9,
      date: str(value.date),
      tags: strings(value.tags),
    };
  });
}

/* -------------------------------- entry points ---------------------------- */

/**
 * Coerces an untrusted document into a valid partial override, keeping only the
 * domains it actually declares. Used both when reading from the store and
 * before writing to it, so the store can only ever hold a shape the site
 * understands.
 */
export function normalizeOverrides(raw: unknown): Overrides {
  const value = record(raw);
  const result: Overrides = {};

  if ("profile" in value) result.profile = normalizeProfile(value.profile, defaultContent.profile);
  if ("posts" in value) result.posts = normalizePosts(value.posts, defaultContent.posts);
  if ("projects" in value) result.projects = normalizeProjects(value.projects);
  if ("journey" in value) result.journey = normalizeJourney(value.journey);
  if ("experience" in value) result.experience = normalizeExperience(value.experience);
  if ("skills" in value) result.skills = normalizeSkills(value.skills);
  if ("achievements" in value) result.achievements = normalizeAchievements(value.achievements);
  if ("media" in value) result.media = normalizeMedia(value.media);

  return result;
}

/** Merges a (possibly null) override document over the committed defaults. */
export function resolveContent(overrides: Overrides | null | undefined): SiteContent {
  const safe = overrides ? normalizeOverrides(overrides) : {};
  return {
    profile: safe.profile ?? defaultContent.profile,
    posts: safe.posts ?? defaultContent.posts,
    projects: safe.projects ?? defaultContent.projects,
    journey: safe.journey ?? defaultContent.journey,
    experience: safe.experience ?? defaultContent.experience,
    skills: safe.skills ?? defaultContent.skills,
    achievements: safe.achievements ?? defaultContent.achievements,
    media: safe.media ?? defaultContent.media,
  };
}
