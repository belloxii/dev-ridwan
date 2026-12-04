import type { Achievement } from "@/lib/types";

/** Only confirmed programme participation is listed here; no placeholder awards. */
export const achievements: Achievement[] = [
  {
    id: "talent-nation-learn-at-earn-2026",
    kind: "program",
    title: "Learn2Earn Fellowship",
    organization: "Talent Nation Program",
    date: "2026",
    description:
      "Fellowship focused on developing practical full-stack and AI-native engineering skills through structured learning and project-based work.",
    icon: "GraduationCap",
    sample: false,
  },
];
