/**
 * Factories for new entries in the `/me` editor.
 *
 * Every identifier is derived from the entry's own text plus a counter over what
 * already exists — never from `Date.now()` or `Math.random()`, which would make
 * server and client render differently. Dates come in as a `today` argument the
 * server computed, for the same reason.
 *
 * Fields start deliberately blank or obviously placeholder: this editor exists
 * to hold real history, so it must never invent one.
 */
import { PLACEHOLDER_IMAGE } from "@/lib/content/placeholder";
import { uniqueSlug } from "@/lib/slugify";
import type {
  Achievement,
  ExperienceEntry,
  JourneyMilestone,
  MediaItem,
  NowItem,
  Post,
  PostImage,
  Profile,
  Project,
  ProjectGalleryItem,
  ProjectLink,
  SkillCluster,
  SocialLink,
} from "@/lib/types";

/* -------------------------------- profile --------------------------------- */

export function blankNowItem(): NowItem {
  return { label: "", value: "", detail: undefined, icon: "Circle" };
}

export function blankSocial(): SocialLink {
  return { label: "", handle: "", url: "", icon: "Link2" };
}

/* --------------------------------- posts ---------------------------------- */

export function blankPost(profile: Profile, existing: Post[], today: string): Post {
  return {
    id: uniqueSlug("post", existing.map((post) => post.id), "post"),
    type: "thought",
    author: profile.name,
    authorHandle: profile.handle,
    authorAvatar: profile.avatar,
    date: today,
    text: "",
    tags: [],
    likes: 0,
    comments: 0,
    shares: 0,
    visual: "text",
  };
}

export function blankPostImage(): PostImage {
  return { src: "", alt: "" };
}

/* -------------------------------- projects -------------------------------- */

export function blankProject(existing: Project[], today: string): Project {
  return {
    slug: uniqueSlug("new-project", existing.map((project) => project.slug), "project"),
    name: "New project",
    tagline: "",
    description: "",
    category: ["Product"],
    status: "building",
    date: today.slice(0, 4),
    cover: PLACEHOLDER_IMAGE,
    coverAlt: "",
    problem: "",
    solution: "",
    role: "",
    tech: [],
    challenges: [],
    results: [],
    lessons: [],
    gallery: [],
    links: [],
    tags: [],
  };
}

export function blankProjectLink(): ProjectLink {
  return { label: "", url: "", icon: "ExternalLink" };
}

export function blankGalleryItem(): ProjectGalleryItem {
  return { src: "", alt: "" };
}

/* -------------------------------- journey --------------------------------- */

export function blankMilestone(today: string): JourneyMilestone {
  return { year: today.slice(0, 4), title: "", description: "", tags: [] };
}

/* ------------------------------- experience ------------------------------- */

export function blankExperience(): ExperienceEntry {
  return {
    organization: "",
    role: "",
    period: "",
    type: "work",
    description: "",
    achievements: [],
    skills: [],
  };
}

/* --------------------------------- skills --------------------------------- */

export function blankSkillCluster(): SkillCluster {
  return { name: "", icon: "Wrench", description: "", skills: [] };
}

/* ------------------------------ achievements ------------------------------ */

export function blankAchievement(existing: Achievement[], today: string): Achievement {
  return {
    id: uniqueSlug("achievement", existing.map((item) => item.id), "achievement"),
    kind: "award",
    title: "",
    organization: "",
    date: today.slice(0, 4),
    description: "",
    icon: "Trophy",
  };
}

/* --------------------------------- media ---------------------------------- */

export function blankMediaItem(existing: MediaItem[], today: string): MediaItem {
  return {
    id: uniqueSlug("media", existing.map((item) => item.id), "media"),
    type: "screenshot",
    title: "",
    caption: "",
    src: PLACEHOLDER_IMAGE,
    ratio: 16 / 9,
    date: today.slice(0, 4),
    tags: [],
  };
}
