import type { Profile } from "@/lib/types";

/** Public profile content. Keep every claim accurate and current. */
export const profile: Profile = {
  name: "Ridwan Bello",
  handle: "@belloxii",
  headline: "AI-Native Full-Stack Engineer | Software Developer",
  location: "Ilorin, Kwara State, Nigeria",
  locationFlag: "🇳🇬",
  status: "Open to AI & software engineering opportunities",
  statusLive: true,
  bio:
    "I build practical software products that solve real-world problems. My work spans full-stack development, backend systems, data workflows and AI integrations, with a growing focus on LLM-powered applications and automation.",
  longBio:
    "I'm a Computer Science graduate from the University of Ilorin and a software developer working across Java, Spring Boot, JavaScript, TypeScript, React, Python and SQL. Since 2021, I've worked in the ICT Unit at Kwara State TESCOM, supporting ICT operations, staff-data processing, reporting and digital workflows. My work has included promotion-letter processing for more than 7,000 staff and confirmation documentation for 1,942 Level 8 officers.\n\nI also founded INVO Technologies, where I build products including COOPR8, a cooperative-finance SaaS platform, and Invo School. My current projects explore education technology, social gaming and agentic AI. In COOPR8, I integrated Google's Gemini API into a document-scanning workflow for OCR and data-field organisation. I'm currently developing my capabilities as an AI-Native Full-Stack Engineer through the Learn@Earn Fellowship at Talent Nation.",
  avatar: "https://avatars.githubusercontent.com/u/34549834?v=4",
  avatarAlt: "Ridwan Bello's GitHub profile picture",
  cover: "/assets/ridwan-cover.svg",
  stats: {
    projects: 9,
    products: 6,
    collaborations: 0,
    hackathons: 0,
    yearsBuilding: "5+",
  },
  now: [
    { label: "Building", value: "ClassPilot AI & WOWgAIm", detail: "Education technology and social gaming products", icon: "Hammer" },
    { label: "Learning", value: "Python & AI Engineering", detail: "Learn@Earn Fellowship  -  Talent Nation", icon: "Brain" },
    { label: "Exploring", value: "LLM Applications & AI Agents", detail: "Practical automation and agentic workflows", icon: "Compass" },
    { label: "Open to", value: "Internships & Collaborations", detail: "AI engineering and full-stack software opportunities", icon: "Handshake" },
  ],
  socials: [
    { label: "Website", handle: "dev-ridwan.vercel.app", url: "https://dev-ridwan.vercel.app/", icon: "Globe" },
    { label: "GitHub", handle: "@belloxii", url: "https://github.com/belloxii", icon: "Github" },
    { label: "LinkedIn", handle: "in/RidwanBA", url: "https://www.linkedin.com/in/RidwanBA", icon: "Linkedin" },
    { label: "X", handle: "@belloxii", url: "https://www.x.com/belloxii", icon: "Twitter" },
    { label: "WhatsApp", handle: "Chat on WhatsApp", url: "https://wa.me/2348101237991", icon: "WhatsApp" },
  ],
  email: "",
  contact: {
    availability: "Open to AI engineering internships, software engineering roles and meaningful collaborations",
    responseTime: "Usually replies within a day",
    collaboration: "Full-stack product development, AI integrations, automation and early-stage product building",
  },
  featuredProjectSlug: "coopr8",
};
