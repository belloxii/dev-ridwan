import type { Achievement } from "@/lib/types";

/**
 * SAMPLE achievements — every entry is a clearly-labelled placeholder.
 * No real awards, programs, or certifications are claimed. Replace with
 * genuine achievements as you earn them.
 */
export const achievements: Achievement[] = [
  {
    id: "ach-hackathon",
    kind: "hackathon",
    title: "Hackathon Finalist (sample)",
    organization: "Placeholder Hackathon",
    date: "2026",
    description: "Sample entry — built a working prototype in a weekend hackathon with a small team.",
    icon: "Trophy",
    sample: true,
  },
  {
    id: "ach-program",
    kind: "program",
    title: "Startup Program (sample)",
    organization: "Placeholder Accelerator",
    date: "2025",
    description: "Sample entry — participated in an early-stage builder / startup program.",
    icon: "Rocket",
    sample: true,
  },
  {
    id: "ach-product",
    kind: "product",
    title: "Shipped First Product",
    organization: "Personal",
    date: "2025",
    description: "Took a project from idea to a usable product that people could actually try.",
    icon: "PackageCheck",
    sample: false,
  },
  {
    id: "ach-cert",
    kind: "certification",
    title: "Certification (sample)",
    organization: "Placeholder Institute",
    date: "2025",
    description: "Sample entry — completed a course / certification in product or engineering.",
    icon: "BadgeCheck",
    sample: true,
  },
  {
    id: "ach-community",
    kind: "community",
    title: "Community Contributor (sample)",
    organization: "Placeholder Community",
    date: "2024",
    description: "Sample entry — contributed to a tech community through building and sharing.",
    icon: "Users",
    sample: true,
  },
  {
    id: "ach-speaking",
    kind: "speaking",
    title: "Meetup Speaker (sample)",
    organization: "Placeholder Meetup",
    date: "2026",
    description: "Sample entry — shared lessons from building products at a local meetup.",
    icon: "Mic",
    sample: true,
  },
];
