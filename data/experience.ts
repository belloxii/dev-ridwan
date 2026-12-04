import type { ExperienceEntry } from "@/lib/types";

/** Verified work, founder and fellowship experience. */
export const experience: ExperienceEntry[] = [
  {
    organization: "Kwara State Senior Secondary Schools Teaching/Non-Teaching Staff Commission (TESCOM)",
    role: "Data Analyst & Web Developer  -  ICT Unit",
    period: "May 2021  -  Present",
    type: "work",
    description:
      "Support ICT operations and digital workflows, process and validate staff records, prepare recurring clearance templates, support reporting and contribute to web-development tasks.",
    achievements: [
      "Supported promotion-letter processing for more than 7,000 staff.",
      "Prepared confirmation documentation for 1,942 Level 8 officers.",
      "Supported staff-data collection, verification and reporting across field and headquarters workflows.",
      "Provided ICT support and helped improve recurring administrative processes.",
    ],
    skills: ["Data analysis", "Data validation", "Web development", "ICT support", "Reporting", "Process improvement", "JavaScript", "SQL"],
    sample: false,
  },
  {
    organization: "INVO Technologies",
    role: "Founder & Software Engineer",
    period: "August 2026  -  Present",
    type: "personal",
    description:
      "Founded a software venture focused on building practical digital products. Lead product direction and hands-on development across cooperative finance, education and other software products.",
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
      "Building stronger Python programming and problem-solving foundations.",
      "Developing practical understanding of LLM integrations, AI applications and full-stack engineering.",
    ],
    skills: ["Python", "JavaScript", "TypeScript", "AI engineering", "LLM APIs", "Problem solving", "Git"],
    sample: false,
  },
];
