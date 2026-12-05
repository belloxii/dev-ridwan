import type { SkillCluster } from "@/lib/types";

/** Skill groups reflect tools and practices used in projects or current training. */
export const skills: SkillCluster[] = [
  {
    name: "Programming languages",
    icon: "Code2",
    description: "Languages used across work, products and ongoing learning.",
    skills: ["Java", "JavaScript", "TypeScript", "Python", "SQL", "PHP"],
  },
  {
    name: "Frontend engineering",
    icon: "PanelsTopLeft",
    description: "Building responsive web applications and user experiences.",
    skills: ["React", "Next.js", "Vite", "Tailwind CSS", "HTML", "CSS"],
  },
  {
    name: "Backend & databases",
    icon: "Database",
    description: "Application services, APIs, data modelling and persistence.",
    skills: ["Spring Boot", "Spring Security", "Node.js", "REST APIs", "PostgreSQL", "MySQL", "Prisma", "Flyway"],
  },
  {
    name: "AI & automation",
    icon: "Sparkles",
    description: "Practical model integrations and AI-enabled product workflows.",
    skills: ["Gemini API integration", "LLM API integration", "Prompt engineering", "AI agent workflows", "OCR and data extraction", "AI-assisted development"],
  },
  {
    name: "Cloud & engineering tools",
    icon: "Cloud",
    description: "Source control, deployment and development environments.",
    skills: ["Git", "GitHub", "Linux", "AWS EC2", "Vercel", "Nginx", "Docker Compose", "CI/CD"],
  },
  {
    name: "Professional & interpersonal strengths",
    icon: "Handshake",
    description: "People-centred ways of working that support thoughtful product development and effective collaboration.",
    skills: ["User-centred thinking", "Empathy and active listening", "Problem-solving", "Analytical thinking", "Critical thinking", "Communication", "Stakeholder collaboration", "Adaptability", "Ownership", "Continuous learning"],
  },
  {
    name: "Product engineering",
    icon: "Layers",
    description: "Turning requirements into maintainable software products.",
    skills: ["Multi-tenant SaaS", "Database design", "API integration", "Authentication", "Debugging", "Testing", "Technical documentation"],
  },
];
