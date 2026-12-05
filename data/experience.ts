import type { ExperienceEntry } from "@/lib/types";

/** Current founder and fellowship experience. */
export const experience: ExperienceEntry[] = [
  {
    organization: "INVO Technologies",
    role: "Founder & Software Engineer",
    period: "2020  -  Present",
    type: "personal",
    description:
      "Founded INVO Technologies in 2020 to build human-centric digital solutions tailored to the needs, workflows and ambitions of users and organisations. The business was formally registered in Nigeria in 2026. Lead product direction and hands-on development across cooperative finance, education and other software products.",
    achievements: [
      "Built and deployed COOPR8, a cooperative finance management SaaS platform.",
      "Developing Invo School and other digital products under the INVO umbrella.",
    ],
    skills: ["Product development", "Java", "Spring Boot", "React", "TypeScript", "PostgreSQL", "AI integration", "Cloud deployment"],
    projectSlug: "invo",
    sample: false,
  },
  {
    organization: "Talent Nation - Learn2Earn",
    role: "Fellow",
    period: "February 2026  -  Present",
    type: "learning",
    description:
      "Talent Nation - Learn2Earn Fellow focused on Python and AI engineering, with ongoing practical learning and project-based skill development.",
    achievements: [
      "Completed the five-tier Digital Translator Python mission.",
      "Strengthening Python programming, problem-solving and applied AI through hands-on work.",
    ],
    skills: ["Python", "AI engineering", "Problem solving", "Git", "Continuous learning"],
    sample: false,
  },
];
