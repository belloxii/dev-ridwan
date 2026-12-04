import type { Project } from "@/lib/types";

/**
 * Portfolio projects. Status labels distinguish shipped products from work in
 * progress and early concepts. Descriptions avoid presenting roadmap items as
 * completed features.
 */
export const projects: Project[] = [
  {
    slug: "invo",
    name: "INVO Technologies",
    tagline: "Building practical digital products for businesses and institutions.",
    description:
      "A Nigerian software venture founded to design, build and operate user-centred digital products, including cooperative finance and education technology solutions.",
    category: ["Product", "Web App"],
    status: "launched",
    date: "2026",
    cover: "/assets/shots/invo-cover.png",
    coverAlt: "The INVO Technologies homepage",
    problem:
      "Businesses and institutions need software that reflects their real workflows, supports different user roles and is practical for the people who use it.",
    solution:
      "INVO develops focused digital products for specific operational needs, with an emphasis on useful workflows, accessible interfaces and maintainable software.",
    role: "Founder and product lead.",
    tech: ["Java", "Spring Boot", "JavaScript", "React", "PostgreSQL", "REST APIs"],
    challenges: [],
    results: ["INVO Technologies was registered in Nigeria in August 2026.", "COOPR8 is deployed and operating as an INVO product."],
    lessons: [],
    gallery: [
      { src: "/assets/shots/invo-1.png", alt: "INVO Technologies homepage", caption: "Company homepage" },
      { src: "/assets/shots/invo-2.png", alt: "INVO Technologies product portfolio", caption: "Product portfolio" },
      { src: "/assets/shots/invo-3.png", alt: "INVO Technologies services", caption: "Services" },
    ],
    links: [{ label: "Visit INVO Technologies", url: "https://www.invo.com.ng/", icon: "Globe" }],
    tags: ["#INVO", "#Software", "#Nigeria"],
    featured: false,
  },
  {
    slug: "coopr8",
    name: "COOPR8",
    tagline: "Cooperative finance management, organised in one platform.",
    description:
      "A multi-tenant cooperative management SaaS platform for member records, savings, loans, shares, payments and day-to-day cooperative operations.",
    category: ["Product", "Web App"],
    status: "launched",
    date: "2026",
    cover: "/assets/shots/coopr8-cover.png",
    coverAlt: "The COOPR8 homepage",
    problem:
      "Many cooperative societies manage member information and financial activity through paper ledgers and disconnected spreadsheets, making reconciliation, reporting and access control difficult.",
    solution:
      "COOPR8 brings cooperative workflows into a shared platform with organisation-level tenant separation, role-based access, savings and loan workflows, share management and Paystack payment integration. A Gemini-powered document-scanning workflow supports OCR and the organisation of extracted data fields.",
    role: "Founder and lead engineer through INVO Technologies.",
    tech: ["Java 17", "Spring Boot", "React", "PostgreSQL", "Flyway", "Paystack", "Cloudinary", "Gemini API", "AWS EC2", "Nginx"],
    challenges: ["Designing tenant isolation for multiple cooperative organisations in a shared application.", "Maintaining secure role-based access across member, staff and administrator workflows.", "Integrating payments and document processing into existing cooperative operations."],
    results: ["Deployed frontend and backend application.", "Backend hosted on AWS EC2 behind Nginx.", "Integrated Paystack payments and Gemini-powered document OCR/data organisation."],
    lessons: [],
    gallery: [
      { src: "/assets/shots/coopr8-1.png", alt: "COOPR8 member management, loan application, repayment, savings, shares and administration features", caption: "Core cooperative workflows" },
      { src: "/assets/shots/coopr8-2.png", alt: "COOPR8 notifications and responsive design section", caption: "Notifications and responsive design" },
      { src: "/assets/shots/coopr8-3.png", alt: "COOPR8 getting-started information", caption: "Getting started" },
    ],
    links: [{ label: "Open COOPR8", url: "https://coopr8.invoit.top/", icon: "ExternalLink" }],
    tags: ["#COOPR8", "#FinTech", "#SaaS", "#MultiTenant"],
    featured: true,
  },
  {
    slug: "invo-data",
    name: "Invo Data",
    tagline: "Mobile data, airtime and bill payments in one place.",
    description:
      "A Nigerian VTU platform for purchasing mobile data and airtime and paying supported electricity and cable television bills.",
    category: ["Product", "Web App"],
    status: "launched",
    date: "2026",
    cover: "/assets/shots/invo-data-cover.png",
    coverAlt: "The Invo Data homepage",
    problem:
      "Customers often have to switch between different services to purchase airtime, data and pay household bills.",
    solution:
      "Invo Data brings supported top-ups and bill-payment services into one digital experience, with a reseller-oriented direction for users who want to operate their own data business.",
    role: "Product builder through INVO Technologies.",
    tech: ["React", "Vite", "JavaScript", "Cloudflare"],
    challenges: [],
    results: [],
    lessons: [],
    gallery: [
      { src: "/assets/shots/invo-data-1.png", alt: "Invo Data service options", caption: "Supported services" },
      { src: "/assets/shots/invo-data-2.png", alt: "Invo Data product benefits", caption: "Service benefits" },
      { src: "/assets/shots/invo-data-3.png", alt: "Invo Data reseller programme", caption: "Reseller programme" },
    ],
    links: [{ label: "Visit Invo Data", url: "https://data.invo.com.ng/", icon: "ExternalLink" }],
    tags: ["#InvoData", "#VTU", "#Nigeria"],
  },
  {
    slug: "skillhub",
    name: "SkillHub",
    tagline: "Learn, teach, barter and monetise expertise.",
    description:
      "A skills and knowledge-exchange ecosystem connecting learners, mentors and peers through mentorship, skill swaps and community learning spaces.",
    category: ["Product", "AI", "Web3"],
    status: "building",
    date: "2026",
    cover: "/assets/shots/skillhub-cover.png",
    coverAlt: "The SkillHub homepage",
    problem:
      "People seeking practical skills often struggle to find relevant guidance, while people with useful knowledge need accessible ways to teach, exchange skills and earn from their expertise.",
    solution:
      "SkillHub brings together mentorship, peer-to-peer skill exchange and knowledge-hub discovery. Its product direction includes AI-assisted learning roadmaps and escrow-supported payments.",
    role: "Founder and product builder  -  product direction, architecture and implementation.",
    tech: ["React", "JavaScript", "Spring Boot", "PostgreSQL", "Gemini API"],
    challenges: ["Designing useful skill matching and exchange flows.", "Keeping onboarding simple while collecting enough information for relevant matches.", "Making trust and payment protection understandable to users."],
    results: ["A public alpha prototype is available for review."],
    lessons: [],
    gallery: [
      { src: "/assets/shots/skillhub-1.png", alt: "SkillHub product features", caption: "The feature set" },
      { src: "/assets/shots/skillhub-2.png", alt: "SkillHub mentorship and skill exchange comparison", caption: "Mentorship and skill exchange" },
      { src: "/assets/shots/skillhub-3.png", alt: "SkillHub frequently asked questions", caption: "Frequently asked questions" },
    ],
    links: [{ label: "Try SkillHub alpha", url: "https://skillhub-alpha.vercel.app/", icon: "ExternalLink" }],
    tags: ["#SkillHub", "#EdTech", "#Skills"],
  },
  {
    slug: "invo-school",
    name: "Invo School",
    tagline: "A school management platform for connected school communities.",
    description:
      "An education technology product in development for school administrators, teachers, students and parents, bringing school operations and learning workflows into one platform.",
    category: ["Product", "Web App", "AI"],
    status: "building",
    date: "2026",
    cover: "/assets/ridwan-cover.svg",
    coverAlt: "Abstract technology artwork for Invo School",
    problem:
      "Schools need connected tools for administration, communication, academic records and assessments without relying on disconnected manual processes.",
    solution:
      "Invo School is being developed around school administration and academic workflows. AI-assisted CBT marking is planned as a premium capability; it should not be treated as a completed feature until its end-to-end implementation is verified.",
    role: "Founder and product builder through INVO Technologies.",
    tech: ["React", "TypeScript", "Vite", "JavaScript"],
    challenges: [],
    results: [],
    lessons: [],
    gallery: [],
    links: [{ label: "INVO Technologies", url: "https://www.invo.com.ng/", icon: "Globe" }],
    tags: ["#InvoSchool", "#EdTech", "#Building"],
  },
  {
    slug: "classpilot",
    name: "ClassPilot AI",
    tagline: "Plan, create and deliver better learning events.",
    description:
      "An AI-assisted event and masterclass platform designed to help organisers plan programmes, generate teaching materials, build event pages, manage registrations and coordinate communications.",
    category: ["Product", "AI", "Web App"],
    status: "building",
    date: "2026",
    cover: "/assets/ridwan-cover.svg",
    coverAlt: "Abstract technology artwork for ClassPilot AI",
    problem:
      "Running a masterclass or learning event involves coordinating content, branding, registration, payments, schedules and participant communication across several disconnected tools.",
    solution:
      "ClassPilot AI brings event planning and delivery workflows together. The current repository includes event workspaces, AI-assisted learning-content generation, a website builder, registration and payment workflows, and communication integrations. The learning portal, assessment workflows and production hardening remain on the roadmap.",
    role: "Product owner and lead developer.",
    tech: ["Next.js", "TypeScript", "PostgreSQL", "Prisma", "Paystack", "Resend", "WhatsApp Cloud API", "AI provider integrations"],
    challenges: ["Keeping AI-generated content editable and versioned.", "Separating event-organisation workflows from learner-facing features.", "Ensuring payment and communication integrations report only verified outcomes."],
    results: ["Public source repository with a phased implementation roadmap and CI workflow."],
    lessons: [],
    gallery: [],
    links: [{ label: "View ClassPilot AI on GitHub", url: "https://github.com/belloxii/classpilot", icon: "Github" }],
    tags: ["#ClassPilotAI", "#EdTech", "#AI", "#Masterclasses"],
    featured: true,
  },
  {
    slug: "wowgaim",
    name: "WOWgAIm",
    tagline: "Create. Play. Compete. Where games become social.",
    description:
      "A social gaming platform where creators can build and host interactive games and timed trivia challenges, while participants join games and follow live results.",
    category: ["Product", "AI", "Web App"],
    status: "building",
    date: "2026",
    cover: "/assets/ridwan-cover.svg",
    coverAlt: "Abstract technology artwork for WOWgAIm",
    problem:
      "Interactive quizzes and social game challenges are often fragmented across separate tools for publishing, joining, hosting and displaying results.",
    solution:
      "WOWgAIm is being developed as a unified creator-and-player experience, with game-code joining, timed questions, live participant updates, a real-time leaderboard and a big-screen host mode.",
    role: "Product owner and lead developer.",
    tech: ["Next.js", "React", "TypeScript", "NestJS", "PostgreSQL", "Prisma", "Socket.IO", "Docker Compose"],
    challenges: ["Designing reliable real-time game sessions and leaderboards.", "Keeping the frontend and backend in one easy-to-run npm-workspaces monorepo.", "Handling timed questions and host controls consistently across player and big-screen views."],
    results: ["Public TypeScript monorepo with frontend, backend, database infrastructure and a documented local development workflow."],
    lessons: [],
    gallery: [],
    links: [{ label: "View WOWgAIm on GitHub", url: "https://github.com/belloxii/wowgaim", icon: "Github" }],
    tags: ["#WOWgAIm", "#Gaming", "#TypeScript", "#RealTime"],
    featured: true,
  },
  {
    slug: "learnflow-ai",
    name: "LearnFlow AI",
    tagline: "Autonomous agents for learning sessions and programmable payments.",
    description:
      "An agentic learning marketplace prototype in which specialised AI agents plan learning goals, discover providers, apply spending policies, create bookings and coordinate payment settlement.",
    category: ["AI", "Web App", "Web3"],
    status: "building",
    date: "2026",
    cover: "/assets/ridwan-cover.svg",
    coverAlt: "Abstract technology artwork for LearnFlow AI",
    problem:
      "Finding a suitable learning provider, arranging a session and handling payment protection can require several manual steps across disconnected services.",
    solution:
      "LearnFlow AI demonstrates a seven-agent workflow backed by a real marketplace database and programmable USDC transfers on Arc testnet through Circle developer-controlled wallets. The session-outcome signal is demo-supplied, and the repository documents which parts are real and which remain simulated.",
    role: "Builder  -  agent workflow, marketplace integration and payment/escrow implementation.",
    tech: ["Next.js", "TypeScript", "PostgreSQL", "Prisma", "Anthropic API", "Circle Developer-Controlled Wallets", "viem", "Arc testnet", "Solidity"],
    challenges: ["Keeping financial authorisation in a deterministic policy engine rather than delegating it to an LLM.", "Separating marketplace, agent orchestration and blockchain responsibilities.", "Documenting simulated inputs and testnet limitations clearly."],
    results: ["Public repository with architecture, security, testing and real-versus-simulated documentation.", "Arc testnet escrow contract and USDC transaction flows are documented in the project."],
    lessons: [],
    gallery: [],
    links: [{ label: "View LearnFlow AI on GitHub", url: "https://github.com/belloxii/LearnFlow-AI", icon: "Github" }],
    tags: ["#LearnFlowAI", "#AIagents", "#Arc", "#USDC"],
  },
  {
    slug: "vyro",
    name: "VYRO",
    tagline: "Create. Remix. Discover.",
    description:
      "An early-stage product concept for an AI-powered social platform focused on creating, remixing and discovering visual content.",
    category: ["Product", "AI", "Web App"],
    status: "idea",
    date: "2026",
    cover: "/assets/ridwan-cover.svg",
    coverAlt: "Abstract technology artwork for VYRO",
    problem:
      "Creators need a simple social experience that connects AI-assisted visual creation with discovery and remixing.",
    solution:
      "VYRO explores a social workflow for AI-generated images and videos, including creator publishing, remix permissions and discovery. This is an early concept, not a completed or deployed product.",
    role: "Product concept and early-stage product direction.",
    tech: ["AI media workflows", "Social product design"],
    challenges: [],
    results: [],
    lessons: [],
    gallery: [],
    links: [],
    tags: ["#VYRO", "#CreativeAI", "#Concept"],
    featured: true,
  },
  {
    slug: "trustreport",
    name: "TrustReport",
    tagline: "Community incident reporting built around evidence and verification.",
    description:
      "A functional proof of concept for privacy-aware community incident reporting, designed to make evidence, corroboration and review status visible.",
    category: ["Product", "AI", "Web App"],
    status: "building",
    date: "2026",
    cover: "/assets/ridwan-cover.svg",
    coverAlt: "Abstract technology artwork for TrustReport",
    problem:
      "Community incident information can spread without enough evidence, structured location details or a transparent way to distinguish unverified reports from corroborated incidents.",
    solution:
      "TrustReport explores structured incident reporting, evidence capture, community corroboration, reviewer audit trails, privacy-aware reporting and a GIS map with safer-route guidance. Its AI pre-assessment uses Gemini when configured and a clearly identified heuristic fallback otherwise.",
    role: "Product builder and full-stack implementer.",
    tech: ["React 19", "TypeScript", "TanStack Start", "Tailwind CSS", "Google Gemini API", "GIS"],
    challenges: [
      "Making report credibility and verification status transparent instead of treating every submission as confirmed.",
      "Protecting reporter privacy while keeping incident information useful.",
      "Separating AI-assisted pre-assessment from human review and official verification.",
    ],
    results: [
      "Functional hackathon proof of concept with structured reporting, corroboration, reviewer audit trails and GIS features.",
      "Public source repository with implementation and technical limitations documented.",
    ],
    lessons: [],
    gallery: [],
    links: [{ label: "View TrustReport on GitHub", url: "https://github.com/belloxii/trustreport", icon: "Github" }],
    tags: ["#TrustReport", "#CivicTech", "#AI", "#InformationYouCanTrust"],
    featured: true,
  },
];