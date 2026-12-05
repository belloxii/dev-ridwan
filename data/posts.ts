import type { Post } from "@/lib/types";
import { profile } from "./profile";

/**
 * Portfolio updates about current products and learning milestones.
 * Engagement counters remain zero until genuine interactions are collected.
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
    id: "post-ragup-kickoff",
    type: "building",
    author: profile.name,
    authorHandle: profile.handle,
    authorAvatar: profile.avatar,
    date: "2026-12-04",
    projectSlug: "ragup",
    text:
      "I'm building RAGUP as my personal, hands-on learning project to strengthen my skills in Python, Django, FastAPI and AI engineering. Rather than creating a platform to teach users, I'm using the process of developing a working Retrieval-Augmented Generation (RAG) application to learn the technologies from the ground up. The planned stack includes Django for the main web application, FastAPI for API services, Gemini as the initial AI provider and Docker for the development environment. As I build, I'll practise document ingestion, text chunking, embeddings, vector search, retrieval and grounded AI responses. I'll work through the implementation phase by phase, test what I build, document the concepts and share the lessons from the process.",
    tags: ["#RAGUP", "#Python", "#Django", "#FastAPI", "#Gemini", "#Docker", "#RAG", "#BuildingInPublic"],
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
      "Currently developing ClassPilot AI, a platform for planning and delivering masterclasses. The work brings together AI-assisted learning content, event pages, registration, payments and participant communication.",
    tags: ["#ClassPilotAI", "#EdTech", "#AI"],
    likes: 0,
    comments: 0,
    shares: 0,
    visual: "project",
  },
  {
    id: "post-wowgaim-linkedin",
    type: "building",
    author: profile.name,
    authorHandle: profile.handle,
    authorAvatar: profile.avatar,
    date: "2026-12-04",
    projectSlug: "wowgaim",
    text:
      "I'm building WOWgAIm, a social trivia and challenge platform where creators can publish timed games and players can join with a game code. The project is being developed as a JavaScript and TypeScript monorepo, with timed questions, live game updates, leaderboards and a big-screen host experience. The goal is to make creating and playing interactive challenges feel social, simple and fun.",
    tags: ["#WOWgAIm", "#JavaScript", "#TypeScript", "#SocialGaming", "#BuildingInPublic"],
    likes: 0,
    comments: 0,
    shares: 0,
    visual: "project",
    featured: true,
  },
  {
    id: "post-learn2earn-digital-translator",
    type: "learning",
    author: profile.name,
    authorHandle: profile.handle,
    authorAvatar: profile.avatar,
    date: "2026-12-04",
    text:
      "A progress update from my Talent Nation Learn@Earn Fellowship: I've completed the five-tier Digital Translator Python mission. The work covered writing clear instructions, designing an ATM algorithm, building a calculator around input-processing-output, understanding data types and digital representation, and planning the architecture of an online store. It was a useful exercise in breaking problems down, expressing logic clearly and connecting programming concepts to practical systems. I'm continuing to build my Python and problem-solving foundations through hands-on work.",
    tags: ["#TalentNation", "#Learn2Earn", "#Python", "#DigitalTranslator", "#ProblemSolving"],
    likes: 0,
    comments: 0,
    shares: 0,
    visual: "text",
    featured: true,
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
