/* ============================================================
   Domain types — the contract between the data layer and the UI.
   `SiteContent` at the bottom of this file is the whole editable
   document: what `/me` writes and what every page reads.
   ============================================================ */

export type Theme = "light" | "dark";

export interface SocialLink {
  label: string;
  handle: string;
  url: string;
  /** lucide icon name */
  icon: string;
}

export interface ProfileStats {
  projects: number;
  products: number;
  collaborations: number;
  hackathons: number;
  yearsBuilding: string;
}

export interface NowItem {
  label: string;
  value: string;
  detail?: string;
  icon: string;
}

export interface Profile {
  name: string;
  handle: string;
  headline: string;
  location: string;
  locationFlag: string;
  status: string;
  statusLive: boolean;
  bio: string;
  longBio: string;
  avatar: string;
  cover: string;
  avatarAlt: string;
  stats: ProfileStats;
  now: NowItem[];
  socials: SocialLink[];
  email: string;
  contact: { availability: string; responseTime: string; collaboration: string };
  featuredProjectSlug: string;
  /** Path or URL to a résumé/CV. Empty or missing hides every Resume button. */
  resumeUrl?: string;
  /** Label for that button; falls back to "Resume" when unset. */
  resumeLabel?: string;
}

/* ---------------------------------- posts --------------------------------- */

export type PostType =
  | "launch"
  | "building"
  | "achievement"
  | "learning"
  | "thought"
  | "event"
  | "announcement";

export interface PostImage {
  src: string;
  alt: string;
  /** natural aspect ratio used to keep the layout stable while loading */
  ratio?: number;
}

export interface Post {
  id: string;
  type: PostType;
  author: string;
  authorHandle: string;
  authorAvatar: string;
  date: string;
  /** optional link to a related project */
  projectSlug?: string;
  text: string;
  images?: PostImage[];
  tags: string[];
  likes: number;
  comments: number;
  shares: number;
  /** kind of post visual */
  visual: "text" | "image" | "project";
  featured?: boolean;
}

/* -------------------------------- projects -------------------------------- */

export type ProjectStatus = "building" | "launched" | "idea" | "exploring";
export type ProjectCategory = "Product" | "Web App" | "AI" | "Web3" | "Experiment";

export interface ProjectLink {
  label: string;
  url: string;
  icon?: string;
}

export interface ProjectGalleryItem {
  src: string;
  alt: string;
  caption?: string;
}

export interface Project {
  slug: string;
  name: string;
  tagline: string;
  description: string;
  category: ProjectCategory[];
  status: ProjectStatus;
  date: string;
  cover: string;
  coverAlt: string;
  problem: string;
  solution: string;
  role: string;
  tech: string[];
  challenges: string[];
  results: string[];
  lessons: string[];
  gallery: ProjectGalleryItem[];
  links: ProjectLink[];
  tags: string[];
  featured?: boolean;
}

/* -------------------------------- journey --------------------------------- */

export interface JourneyMilestone {
  year: string;
  title: string;
  description: string;
  projectSlug?: string;
  image?: string;
  imageAlt?: string;
  tags: string[];
  current?: boolean;
}

/* ------------------------------- experience ------------------------------- */

export interface ExperienceEntry {
  organization: string;
  role: string;
  period: string;
  type: "work" | "community" | "learning" | "personal";
  description: string;
  achievements: string[];
  skills: string[];
  projectSlug?: string;
  sample?: boolean;
}

/* --------------------------------- skills --------------------------------- */

export interface SkillCluster {
  name: string;
  icon: string;
  description: string;
  skills: string[];
}

/* ------------------------------ achievements ------------------------------ */

export type AchievementKind = "hackathon" | "program" | "award" | "certification" | "community" | "product" | "speaking";

export interface Achievement {
  id: string;
  kind: AchievementKind;
  title: string;
  organization: string;
  date: string;
  description: string;
  icon: string;
  url?: string;
  sample?: boolean;
}

/* ---------------------------------- media --------------------------------- */

export type MediaType = "screenshot" | "photo" | "certificate" | "demo" | "video" | "presentation";

export interface MediaItem {
  id: string;
  type: MediaType;
  title: string;
  caption: string;
  src: string;
  /** aspect ratio, e.g. 16/9, 4/3, 1 */
  ratio: number;
  date: string;
  tags: string[];
}

/* ---------------------------------- misc ---------------------------------- */

export interface TabDef {
  id: string;
  label: string;
  icon: string;
}

/* ------------------------------ site content ------------------------------ */

/**
 * Every editable content domain in one document.
 *
 * `data/*.ts` supplies the defaults; `/me` writes a partial override document
 * to the store, and the two are merged per request. Tabs are deliberately
 * absent — they map one-to-one onto rendered panels in code, so they are
 * structure rather than content and are not editable.
 */
export interface SiteContent {
  profile: Profile;
  posts: Post[];
  projects: Project[];
  journey: JourneyMilestone[];
  experience: ExperienceEntry[];
  skills: SkillCluster[];
  achievements: Achievement[];
  media: MediaItem[];
}

/** The keys of `SiteContent`, usable as a runtime list. */
export type ContentDomain = keyof SiteContent;

/**
 * What actually lives in the store: only the domains that have been edited.
 * Anything absent falls through to the committed defaults, so a fresh install
 * and an empty store render identically.
 */
export type Overrides = Partial<SiteContent>;
