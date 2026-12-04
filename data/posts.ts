import type { Post } from "@/lib/types";
import { profile } from "./profile";

/**
 * Portfolio updates about current products. Engagement counters remain zero
 * until genuine interactions are collected; no fabricated social proof.
 */
export const posts: Post[] = [
  {
    id: "post-coopr8-product",
    type: "launch",
    author: profile.name,
    authorHandle: profile.handle,
    authorAvatar: profile.avatar,
    date: "2026-12-04",
    projectSlug: "coopr8",
    text:
      "Building COOPR8 has been a practical lesson in turning cooperative finance workflows into a multi-tenant SaaS product. The platform brings member records, savings, loans, shares and payments together, with Gemini-powered document scanning as part of the workflow.",
    tags: ["#COOPR8", "#SaaS", "#FinTech", "#Gemini"],
    likes: 0,
    comments: 0,
    shares: 0,
    visual: "project",
    featured: true,
  },
  {
    id: "post-classpilot-progress",
    type: "building",
    author: profile.name,
    authorHandle: profile.handle,
    authorAvatar: profile.avatar,
    date: "2026-12-04",
    projectSlug: "classpilot",
    text:
      "Currently developing ClassPilot AI  -  a platform for planning and delivering masterclasses. The work brings together AI-assisted learning content, event pages, registration, payments and participant communication.",
    tags: ["#ClassPilotAI", "#EdTech", "#AI"],
    likes: 0,
    comments: 0,
    shares: 0,
    visual: "project",
  },
  {
    id: "post-wowgaim-progress",
    type: "building",
    author: profile.name,
    authorHandle: profile.handle,
    authorAvatar: profile.avatar,
    date: "2026-12-04",
    projectSlug: "wowgaim",
    text:
      "Building WOWgAIm as a social gaming platform for creating and hosting interactive games. Current product priorities include timed questions, game-code joining, live leaderboards and a big-screen host experience.",
    tags: ["#WOWgAIm", "#TypeScript", "#RealTime"],
    likes: 0,
    comments: 0,
    shares: 0,
    visual: "project",
  },
  {
    id: "post-learnflow-ai",
    type: "learning",
    author: profile.name,
    authorHandle: profile.handle,
    authorAvatar: profile.avatar,
    date: "2026-12-04",
    projectSlug: "learnflow-ai",
    text:
      "Exploring agentic workflows with LearnFlow AI. The project demonstrates how specialised agents can coordinate learning plans, marketplace discovery and payment workflows, while deterministic policy checks keep financial decisions outside the LLM.",
    tags: ["#LearnFlowAI", "#AIAgents", "#Arc", "#USDC"],
    likes: 0,
    comments: 0,
    shares: 0,
    visual: "project",
  },
];
