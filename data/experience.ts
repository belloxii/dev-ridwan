import type { ExperienceEntry } from "@/lib/types";

/** Current founder and fellowship experience. */
export const experience: ExperienceEntry[] = [
  {
    organization: "INVO Technologies",
    role: "Founder & Software Engineer",
    period: "August 2026  -  Present",
    type: "personal",
    description:
      "Founded a software venture focused on building human-centric digital solutions tailored to the needs, workflows and ambitions of users and organisations. Lead product direction and hands-on development across cooperative finance, education and other software products.",
    achievements: [
      "Built and deployed COOPR8, a cooperative finance management SaaS platform.",
      "Developing Invo School and other digital products under the INVO umbrella.",
    ],
    skills: ["Product development", "Java", "Spring Boot", "React", "TypeScript", "PostgreSQL", "AI integration", "Cloud deployment"],
    projectSlug: "invo",
    sample: false,
  },
  {
    organization: "Talent Nation  -  Learn@Earn Fellowship",
    role: "AI-Native Full-Stack Engineering Fellow",
    period: "2026  -  Present",
    type: "learning",
    description:
      "Developing practical full-stack and AI engineering capability through structured learning, coding exercises, technical assessments and project-based work.",
    achievements: [
      "Completed the five-tier Digital Translator Python mission, covering instruction writing, an ATM algorithm, calculator input-processing-output, data types and digital representation, and online-store architecture.",
      "Strengthening Python programming, problem-solving, LLM integrations and applied AI through hands-on work.",
    ],
    skills: ["Python", "JavaScript", "TypeScript", "AI engineering", "LLM APIs", "Problem solving", "Git"],
    sample: false,
  },
];
