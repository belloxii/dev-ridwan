import type { MediaItem } from "@/lib/types";

/**
 * SAMPLE media gallery. Every `src` here is generated abstract art, so each item
 * is labelled "(sample)" and captioned "Placeholder" — nothing in this list is a
 * real screenshot, photo, certificate or demo, and it shouldn't read as one.
 *
 * Real screenshots do exist, in `public/assets/shots/` — they're wired into the
 * projects in data/projects.ts. Point these items at them (and set each `ratio`
 * to match: covers are 1200×750, gallery frames 1200×900) as you replace them.
 */
export const mediaItems: MediaItem[] = [
  { id: "m1", type: "screenshot", title: "SkillHub dashboard (sample)", caption: "Placeholder learner dashboard", src: "/assets/media-1.svg", ratio: 16 / 9, date: "2026", tags: ["SkillHub"] },
  { id: "m2", type: "screenshot", title: "Wale discovery (sample)", caption: "Placeholder apartment discovery flow", src: "/assets/media-2.svg", ratio: 4 / 3, date: "2026", tags: ["Wale"] },
  { id: "m3", type: "certificate", title: "Certificate (sample)", caption: "Placeholder certification", src: "/assets/media-3.svg", ratio: 1, date: "2025", tags: ["Certification"] },
  { id: "m4", type: "photo", title: "Event photo (sample)", caption: "Placeholder community event", src: "/assets/media-4.svg", ratio: 3 / 4, date: "2025", tags: ["Events"] },
  { id: "m5", type: "demo", title: "Product demo (sample)", caption: "Placeholder product walkthrough", src: "/assets/media-5.svg", ratio: 16 / 9, date: "2026", tags: ["Demos"] },
  { id: "m6", type: "screenshot", title: "AI experiment (sample)", caption: "Placeholder assistant concept", src: "/assets/media-6.svg", ratio: 4 / 5, date: "2025", tags: ["AI"] },
  { id: "m7", type: "photo", title: "Build session (sample)", caption: "Placeholder working session", src: "/assets/media-7.svg", ratio: 1, date: "2025", tags: ["Building"] },
  { id: "m8", type: "screenshot", title: "Side project (sample)", caption: "Placeholder app interface", src: "/assets/media-8.svg", ratio: 3 / 2, date: "2025", tags: ["Web App"] },
  { id: "m9", type: "presentation", title: "Talk slides (sample)", caption: "Placeholder presentation deck", src: "/assets/media-9.svg", ratio: 4 / 3, date: "2026", tags: ["Speaking"] },
  { id: "m10", type: "video", title: "Demo video (sample)", caption: "Placeholder product video", src: "/assets/media-10.svg", ratio: 16 / 9, date: "2026", tags: ["Video"] },
  { id: "m11", type: "screenshot", title: "SkillHub mentor view (sample)", caption: "Placeholder mentorship matching view", src: "/assets/media-11.svg", ratio: 1, date: "2026", tags: ["SkillHub"] },
  { id: "m12", type: "certificate", title: "Certificate (sample)", caption: "Placeholder course completion", src: "/assets/media-12.svg", ratio: 4 / 3, date: "2024", tags: ["Certification"] },
];
