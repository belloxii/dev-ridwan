import type { JourneyMilestone } from "@/lib/types";

/** Selected milestones from education, product building and technical learning. */
export const journey: JourneyMilestone[] = [
  {
    year: "2015–2019",
    title: "Computer Science at the University of Ilorin",
    description:
      "Studied Computer Science and completed a Bachelor of Science degree, building a foundation in computing, software and problem-solving.",
    tags: ["#ComputerScience", "#UniversityOfIlorin", "#Education"],
  },
  {
    year: "2026",
    title: "Founded INVO Technologies",
    description:
      "Established a software venture to build practical digital products, including COOPR8 and Invo School.",
    projectSlug: "invo",
    tags: ["#Entrepreneurship", "#INVO", "#SaaS"],
  },
  {
    year: "2026",
    title: "Joined the Talent Nation Learn@Earn Fellowship",
    description:
      "Started a structured learning journey in Python, full-stack engineering and applied AI, with practical coding missions and project-based work.",
    tags: ["#TalentNation", "#Learn2Earn", "#Python", "#AIEngineering"],
  },
  {
    year: "2026",
    title: "Completed the Digital Translator mission",
    description:
      "Worked through all five tiers of the Python mission, from instruction writing and algorithm design to input-processing-output, data representation and online-store architecture.",
    tags: ["#Python", "#ProblemSolving", "#DigitalTranslator"],
  },
  {
    year: "2026",
    title: "Building AI-native products",
    description:
      "Developing products across education technology, social gaming and agentic AI while strengthening full-stack and Python engineering skills.",
    projectSlug: "classpilot",
    tags: ["#AI", "#ClassPilotAI", "#WOWgAIm", "#LearnFlowAI"],
    current: true,
  },
];
