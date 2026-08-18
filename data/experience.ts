import type { ExperienceEntry } from "@/lib/types";

/**
 * SAMPLE experience data — clearly labelled so nothing is mistaken for
 * real employment. Replace with real roles as they come. No invented
 * companies or titles: each entry is explicitly sample/placeholder.
 */
export const experience: ExperienceEntry[] = [
  {
    organization: "Personal Building Practice",
    role: "Independent Product Builder (sample)",
    period: "2025 — Present",
    type: "personal",
    description:
      "Building products end-to-end as an independent builder — from problem framing and product design through implementation and iteration.",
    achievements: [
      "Shipped SkillHub and Wale as working products in progress.",
      "Developed a repeatable build loop: problem → prototype → test → refine.",
    ],
    skills: ["Product strategy", "React / Next.js", "Full-stack prototyping", "AI-assisted development"],
    projectSlug: "skillhub",
    sample: true,
  },
  {
    organization: "Community & Hackathons",
    role: "Participant & Collaborator (sample)",
    period: "2024 — Present",
    type: "community",
    description:
      "Active in tech communities and hackathon environments — building prototypes under time pressure and learning through collaboration.",
    achievements: [
      "Participated in multiple hackathon weekends (sample count: 6).",
      "Built prototypes in small teams under 24–48 hour constraints.",
    ],
    skills: ["Rapid prototyping", "Team collaboration", "Pitching", "Time-boxed delivery"],
    sample: true,
  },
  {
    organization: "Self-Directed Learning",
    role: "Learning Journey",
    period: "2024 — Present",
    type: "learning",
    description:
      "Structured self-learning across product development, AI and emerging tech — documented in public as a way to build and teach simultaneously.",
    achievements: [
      "Working knowledge of React, Java / Spring Boot, and API design.",
      "Deepening expertise in AI agents, prompt engineering, and AI product development.",
    ],
    skills: ["React", "JavaScript", "Java", "Spring Boot", "APIs", "Git"],
    sample: false,
  },
];
