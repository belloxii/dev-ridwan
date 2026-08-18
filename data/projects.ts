import type { Project } from "@/lib/types";

/**
 * Sample project data. SkillHub and Wale use the concepts you provided;
 * the rest are clearly-labelled placeholder projects to fill out the
 * showcase. Replace freely — the UI renders entirely from this array.
 */
export const projects: Project[] = [
  {
    slug: "skillhub",
    name: "SkillHub",
    tagline: "Learning, mentorship & skill exchange in one place.",
    description:
      "A platform that makes learning, mentorship and skill exchange easier by connecting people with useful knowledge and practical learning opportunities.",
    category: ["Product", "AI", "Web3"],
    status: "building",
    date: "2026",
    cover: "/assets/project-skillhub.svg",
    coverAlt: "SkillHub cover artwork",
    problem:
      "Access to practical skills and mentorship is uneven. People who want to learn often can't find the right guidance, and people with knowledge lack a simple way to share it and be recognised for it.",
    solution:
      "SkillHub connects learners with mentors and peers around specific, practical skills — pairing structured learning paths with real mentorship and a lightweight way to exchange knowledge for knowledge.",
    role: "Founder & lead builder — product direction, architecture, and front-to-back implementation.",
    tech: ["React", "Next.js", "Spring Boot", "PostgreSQL", "AI assistance"],
    challenges: [
      "Designing a matching model that feels helpful rather than transactional.",
      "Keeping onboarding light while still capturing enough to make good matches.",
      "Balancing a Web3 skill-exchange layer without adding friction for everyday users.",
    ],
    results: [
      "Working prototype of the core learn ↔ mentor loop.",
      "A repeatable structure for turning a skill into a guided path.",
    ],
    lessons: [
      "The matching logic matters less than the quality of the first conversation it creates.",
      "Removing steps from onboarding did more for engagement than any single feature.",
    ],
    gallery: [
      { src: "/assets/project-skillhub-1.svg", alt: "SkillHub dashboard concept", caption: "Learner dashboard" },
      { src: "/assets/project-skillhub-2.svg", alt: "SkillHub mentorship view", caption: "Mentorship matching" },
      { src: "/assets/project-skillhub-3.svg", alt: "SkillHub skill path", caption: "Guided skill path" },
    ],
    links: [
      { label: "View Live Project", url: "#", icon: "ExternalLink" },
      { label: "View Source", url: "#", icon: "Github" },
    ],
    tags: ["#SkillHub", "#EdTech", "#Building"],
    featured: true,
  },
  {
    slug: "wale",
    name: "Wale",
    tagline: "Apartment hunting without the stress.",
    description:
      "A housing discovery platform designed to help people find apartments without the unnecessary stress and exploitation often associated with traditional house hunting.",
    category: ["Product", "Web App"],
    status: "building",
    date: "2026",
    cover: "/assets/project-wale.svg",
    coverAlt: "Wale cover artwork",
    problem:
      "Finding an apartment in Nigeria often means agents, hidden fees, and unreliable listings — a stressful, expensive, and opaque process.",
    solution:
      "Wale focuses on verified listings, transparent pricing, and a direct discovery flow that reduces the number of middlemen between a person and a place to live.",
    role: "Product & front-end lead — flows, interface, and discovery experience.",
    tech: ["React", "Next.js", "REST APIs", "Maps", "PostgreSQL"],
    challenges: [
      "Verifying listings without slowing down how quickly they can go live.",
      "Designing search that works for people who don't know exact areas yet.",
    ],
    results: [
      "Discovery flow prototype with map + list browsing.",
      "A listing model that surfaces total cost, not just rent.",
    ],
    lessons: [
      "Trust is the product — verification is a feature people feel before they can name it.",
    ],
    gallery: [
      { src: "/assets/project-wale-1.svg", alt: "Wale search view", caption: "Map + list discovery" },
      { src: "/assets/project-wale-2.svg", alt: "Wale listing detail", caption: "Transparent listing" },
      { src: "/assets/project-wale-3.svg", alt: "Wale onboarding", caption: "Renter onboarding" },
    ],
    links: [
      { label: "View Live Project", url: "#", icon: "ExternalLink" },
      { label: "View Source", url: "#", icon: "Github" },
    ],
    tags: ["#Wale", "#PropTech", "#Nigeria"],
    featured: true,
  },
  {
    slug: "atlas",
    name: "Atlas (sample)",
    tagline: "A personal knowledge assistant.",
    description:
      "A placeholder AI project: a personal assistant that organises notes, links and ideas into a searchable, connected knowledge map.",
    category: ["AI", "Experiment"],
    status: "exploring",
    date: "2025",
    cover: "/assets/project-atlas.svg",
    coverAlt: "Atlas cover artwork",
    problem: "Ideas and references pile up faster than they can be organised or recalled.",
    solution:
      "Atlas uses AI to connect related notes automatically and answer questions across everything you've saved.",
    role: "Solo experiment — exploring AI-assisted retrieval and agent workflows.",
    tech: ["Next.js", "Vector search", "LLM APIs", "TypeScript"],
    challenges: ["Keeping AI suggestions relevant without being noisy."],
    results: ["Prototype exploring automatic note linking."],
    lessons: ["Good retrieval beats a bigger model for this kind of tool."],
    gallery: [
      { src: "/assets/project-atlas-1.svg", alt: "Atlas graph view", caption: "Knowledge graph" },
      { src: "/assets/project-atlas-2.svg", alt: "Atlas search", caption: "Ask across notes" },
      { src: "/assets/project-atlas-3.svg", alt: "Atlas capture", caption: "Quick capture" },
    ],
    links: [{ label: "View Source", url: "#", icon: "Github" }],
    tags: ["#AI", "#Experiment", "#Sample"],
  },
  {
    slug: "loop",
    name: "Loop (sample)",
    tagline: "Habit & learning streak tracker.",
    description:
      "A placeholder web app for tracking learning habits and building consistent streaks with gentle nudges.",
    category: ["Web App", "Experiment"],
    status: "launched",
    date: "2025",
    cover: "/assets/project-loop.svg",
    coverAlt: "Loop cover artwork",
    problem: "Consistency is the hardest part of learning something new.",
    solution: "Loop turns learning goals into small daily loops with visible progress and streaks.",
    role: "Design + build — a weekend project to test an idea.",
    tech: ["React", "Local-first storage", "PWA"],
    challenges: ["Making streaks motivating rather than stressful."],
    results: ["Shipped a small, self-contained PWA."],
    lessons: ["Forgiving streaks keep people longer than strict ones."],
    gallery: [
      { src: "/assets/project-loop-1.svg", alt: "Loop dashboard", caption: "Streak dashboard" },
      { src: "/assets/project-loop-2.svg", alt: "Loop goal", caption: "Daily loop" },
      { src: "/assets/project-loop-3.svg", alt: "Loop stats", caption: "Progress over time" },
    ],
    links: [
      { label: "View Live Project", url: "#", icon: "ExternalLink" },
      { label: "View Source", url: "#", icon: "Github" },
    ],
    tags: ["#WebApp", "#Sample"],
  },
  {
    slug: "signal",
    name: "Signal (sample)",
    tagline: "Web3 micro-reputation for communities.",
    description:
      "A placeholder Web3 experiment exploring lightweight, portable reputation for online communities.",
    category: ["Web3", "Experiment"],
    status: "idea",
    date: "2026",
    cover: "/assets/project-signal.svg",
    coverAlt: "Signal cover artwork",
    problem: "Reputation earned in one community rarely travels to another.",
    solution: "Signal explores portable, user-owned reputation signals that people carry between communities.",
    role: "Concept & prototype — exploring the idea and its trade-offs.",
    tech: ["Solidity (concept)", "Next.js", "Wallet auth"],
    challenges: ["Avoiding reputation becoming a popularity contest."],
    results: ["Early concept and interface exploration."],
    lessons: ["Portable reputation is as much a social problem as a technical one."],
    gallery: [
      { src: "/assets/project-signal-1.svg", alt: "Signal profile", caption: "Portable profile" },
      { src: "/assets/project-signal-2.svg", alt: "Signal badges", caption: "Earned signals" },
      { src: "/assets/project-signal-3.svg", alt: "Signal graph", caption: "Trust graph" },
    ],
    links: [{ label: "View Source", url: "#", icon: "Github" }],
    tags: ["#Web3", "#Sample"],
  },
  {
    slug: "mesh",
    name: "Mesh (sample)",
    tagline: "Local maker community platform.",
    description:
      "A placeholder product concept for connecting local makers, builders and creators to collaborate on projects.",
    category: ["Product", "Web App"],
    status: "idea",
    date: "2024",
    cover: "/assets/project-mesh.svg",
    coverAlt: "Mesh cover artwork",
    problem: "Local builders often don't know who else is building near them.",
    solution: "Mesh maps local makers and the projects they're open to collaborating on.",
    role: "Concept & product design.",
    tech: ["React", "Maps", "REST APIs"],
    challenges: ["Reaching critical mass in a single locality first."],
    results: ["Concept and early interface sketches."],
    lessons: ["Community products live or die on the first fifty people."],
    gallery: [
      { src: "/assets/project-mesh-1.svg", alt: "Mesh map", caption: "Local map" },
      { src: "/assets/project-mesh-2.svg", alt: "Mesh profile", caption: "Maker profile" },
      { src: "/assets/project-mesh-3.svg", alt: "Mesh projects", caption: "Open collaborations" },
    ],
    links: [{ label: "View Source", url: "#", icon: "Github" }],
    tags: ["#Product", "#Sample"],
  },
];
