import type { JourneyMilestone } from "@/lib/types";

/** Selected milestones from education, professional work and product building. */
export const journey: JourneyMilestone[] = [
  {
    year: "2015–2019",
    title: "Computer Science at the University of Ilorin",
    description:
      "Studied Computer Science and completed a Bachelor of Science degree, building a foundation in computing, software and problem-solving.",
    tags: ["#ComputerScience", "#UniversityOfIlorin", "#Education"],
  },
  {
    year: "2021",
    title: "Joined TESCOM's ICT Unit",
    description:
      "Started working in ICT and data operations, supporting staff-data processing, reporting, digital workflows and web-development tasks.",
    tags: ["#ICT", "#DataAnalysis", "#PublicService"],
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
    title: "Building AI-native products",
    description:
      "Developing products across education technology, social gaming and agentic AI while strengthening full-stack and Python engineering skills through the Learn2Earn Fellowship.",
    projectSlug: "classpilot",
    tags: ["#AI", "#ClassPilotAI", "#WOWgAIm", "#LearnFlowAI"],
    current: true,
  },
];
