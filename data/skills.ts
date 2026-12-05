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
    skills: ["React.js", "HTML5", "CSS3", "Tailwind CSS", "Responsive Web Design"],
  },
  {
    name: "Backend development",
    icon: "Server",
    description: "Application services, APIs, authentication and persistence.",
    skills: ["Django", "FastAPI", "Spring Boot", "Spring Security", "REST APIs", "JWT Authentication", "JPA", "Hibernate"],
  },
  {
    name: "Databases & data management",
    icon: "Database",
    description: "Relational data modelling, queries and schema migrations.",
    skills: ["PostgreSQL", "MySQL", "Relational Database Design", "SQL Queries", "Flyway"],
  },
  {
    name: "AI & automation",
    icon: "Sparkles",
    description: "Practical model integrations and AI-enabled product workflows.",
    skills: ["Gemini API", "LLM Integration", "Retrieval-Augmented Generation (RAG)", "AI Agents", "OCR Workflows", "AI-Assisted Data Processing", "Workflow Automation"],
  },
  {
    name: "Tools & platforms",
    icon: "Cloud",
    description: "Source control, containers, cloud infrastructure and deployment.",
    skills: ["Git", "GitHub", "Docker", "Linux", "AWS EC2", "Vercel", "Cloudinary", "Paystack"],
  },
  {
    name: "Software engineering",
    icon: "Layers",
    description: "Engineering practices used to build and maintain software products.",
    skills: ["Object-Oriented Programming", "API Integration", "Authentication and Authorisation", "Multi-Tenant Architecture", "Database Management", "Debugging", "Version Control", "Software Documentation", "Deployment and Maintenance"],
  },
  {
    name: "Professional & interpersonal strengths",
    icon: "Handshake",
    description: "People-centred ways of working that support thoughtful product development and effective collaboration.",
    skills: ["Analytical Thinking", "Problem-Solving", "Technical Communication", "Collaboration and Teamwork", "Adaptability", "Continuous Learning", "Attention to Detail"],
  },
];
