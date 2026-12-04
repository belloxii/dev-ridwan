import type { TabDef } from "@/lib/types";

/** Profile tabs  -  order here defines the tab strip. */
export const tabs: TabDef[] = [
  { id: "posts", label: "Posts", icon: "Newspaper" },
  { id: "about", label: "About", icon: "UserRound" },
  { id: "projects", label: "Projects", icon: "FolderKanban" },
  { id: "journey", label: "Journey", icon: "Route" },
  { id: "experience", label: "Experience", icon: "Briefcase" },
  { id: "skills", label: "Skills", icon: "Wrench" },
  { id: "achievements", label: "Achievements", icon: "Trophy" },
  { id: "media", label: "Media", icon: "Images" },
];

export const DEFAULT_TAB = "posts";
