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
    organization: "Talent Nation - Learn2Earn",
    role: "Full-Stack Software Developer Track Applicant",
    period: "2026",
    type: "learning",
    description:
      "Pursuing the Talent Nation - Learn2Earn programme and completed the technical assessment for its Full-Stack Software Developer track. Continuing to strengthen full-stack development and applied AI skills through practical projects.",
    achievements: [
      "Completed the programme technical assessment covering algorithms, artificial intelligence, generative AI, machine learning and critical thinking.",
      "Strengthening Python programming, problem-solving, LLM integrations and applied AI through hands-on work.",
    ],
    skills: ["Python", "JavaScript", "TypeScript", "AI engineering", "LLM APIs", "Problem solving", "Git"],
    sample: false,
  },
];
