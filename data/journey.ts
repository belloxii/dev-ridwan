import type { JourneyMilestone } from "@/lib/types";

/** The story of how I got here — a milestone timeline. */
export const journey: JourneyMilestone[] = [
  {
    year: "2024",
    title: "The first spark",
    description:
      "Started exploring technology and building digital products. Everything was new — and everything was interesting.",
    image: "/assets/journey-1.svg",
    imageAlt: "Abstract artwork representing the start of the journey",
    tags: ["#Beginning", "#Curiosity"],
  },
  {
    year: "2025",
    title: "First builds & communities",
    description:
      "Built early projects, joined hackathons, and participated in technology communities. Learned that shipping something small beats planning something large.",
    image: "/assets/journey-2.svg",
    imageAlt: "Abstract artwork representing early builds and community",
    tags: ["#FirstBuilds", "#Hackathons", "#Community"],
  },
  {
    year: "2026",
    title: "Building bigger things",
    description:
      "Started building larger products including SkillHub and Wale — platforms with real users in mind, not just demos.",
    projectSlug: "skillhub",
    image: "/assets/journey-3.svg",
    imageAlt: "Abstract artwork representing larger products",
    tags: ["#SkillHub", "#Wale", "#Products"],
  },
  {
    year: "NOW",
    title: "Deepening & connecting",
    description:
      "Building products, learning AI, exploring Web3, and looking for meaningful collaborations with people building useful things.",
    image: "/assets/journey-4.svg",
    imageAlt: "Abstract artwork representing the present",
    tags: ["#AI", "#Web3", "#Collaboration"],
    current: true,
  },
];
