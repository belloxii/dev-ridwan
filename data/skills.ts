import type { SkillCluster } from "@/lib/types";

/**
 * Skills as clusters of tags — NOT fake percentages. Each cluster is a
 * theme with the concrete skills inside it.
 */
export const skills: SkillCluster[] = [
  {
    name: "Technology",
    icon: "Code2",
    description: "The tools I build with day to day.",
    skills: ["React", "JavaScript", "Java", "Spring Boot", "APIs", "Git", "Databases"],
  },
  {
    name: "AI",
    icon: "Sparkles",
    description: "Building with and around modern AI.",
    skills: ["AI-assisted development", "AI agents", "Prompt engineering", "AI product development"],
  },
  {
    name: "Product",
    icon: "Layers",
    description: "Turning problems into products people use.",
    skills: ["Product strategy", "MVP development", "UX thinking", "User research", "Product validation"],
  },
  {
    name: "Business",
    icon: "TrendingUp",
    description: "The context products live in.",
    skills: ["Entrepreneurship", "Business modeling", "Market research", "Startup strategy"],
  },
];
