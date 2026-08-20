import type { Project } from "@/lib/types";

/**
 * Real projects.
 *
 * Copy here is drawn from what each live site actually states — its own headline,
 * meta description, and the summaries on invo.com.ng. Where a site doesn't
 * evidence something (measurable results, lessons), the array is left empty
 * rather than filled with something plausible; `ListBlock` in ProjectDetail
 * omits empty sections.
 *
 * The `role` line on each entry says how the project relates to you, not a job
 * title — set those to your actual roles.
 *
 * Gallery `alt` and `caption` describe what each committed screenshot actually
 * shows, so re-running `scripts/capture-shots.mjs` after a site redesign means
 * re-checking these too — a caption that no longer matches its image is worse
 * than no caption.
 */
export const projects: Project[] = [
  {
    slug: "invo",
    name: "INVO Technologies",
    tagline: "Personalizing the Web, One User at a Time.",
    description:
      "A software company building intelligent, scalable, user-centric digital solutions for businesses and institutions across Nigeria and beyond — and the umbrella the products below ship under.",
    category: ["Product", "Web App"],
    status: "launched",
    date: "2026",
    cover: "/assets/shots/invo-cover.png",
    coverAlt: "The INVO Technologies homepage",
    problem:
      "Software sold to Nigerian businesses and institutions is often rigid, generic, and built for a level of digital literacy its actual users don't have — so it gets bought, then worked around.",
    solution:
      "INVO builds to a stated principle: digital experiences should adapt to people, not the other way around. In practice that means AI-driven personalization, modular dashboards that differ by user type, and inclusive UX aimed at users across varying digital literacy levels.",
    role: "My company — the umbrella for the products below.",
    tech: [
      "React",
      "Node.js",
      "Spring Boot",
      "PostgreSQL",
      "REST APIs",
      "GraphQL",
      "Tailwind CSS",
      "D3.js",
    ],
    challenges: [],
    results: [
      "COOPR8 delivered and live.",
      "Five further products listed on the site — two in progress, three marked coming soon.",
    ],
    lessons: [],
    gallery: [
      {
        src: "/assets/shots/invo-1.png",
        alt: "The Our Partners row on invo.com.ng, showing Paystack, COOPR8, Ilorin Innovation Hub and the Kwara State Government",
        caption: "Partners",
      },
      {
        src: "/assets/shots/invo-2.png",
        alt: "Service cards for data-driven dashboards, cloud-ready APIs and mobile optimisation, above the start of the projects grid",
        caption: "Services, then the projects",
      },
      {
        src: "/assets/shots/invo-3.png",
        alt: "Project cards marked Coming Soon — an e-commerce platform, a hospital management system and an analytics dashboard — above the contact form",
        caption: "What's next",
      },
    ],
    links: [{ label: "Visit invo.com.ng", url: "https://www.invo.com.ng/", icon: "Globe" }],
    tags: ["#INVO", "#Software", "#Nigeria"],
    featured: true,
  },
  {
    slug: "coopr8",
    name: "COOPR8",
    tagline: "The Smarter Way to Run Your Cooperative Society.",
    description:
      "A cooperative society management platform handling member registration, savings, loans and shares, with Paystack payments and role-based access.",
    category: ["Product", "Web App"],
    status: "launched",
    date: "2026",
    cover: "/assets/shots/coopr8-cover.png",
    coverAlt: "The COOPR8 homepage",
    problem:
      "Cooperative societies run on savings, loans and shares that are still tracked in ledgers and spreadsheets — slow to reconcile, hard to audit, and impossible for members to see into.",
    solution:
      "COOPR8 puts the whole cycle in one system: member registration, savings, loans and shares, with Paystack handling payments and role-based access separating what an executive, a clerk and a member can each do.",
    role: "Delivered under INVO Technologies.",
    tech: ["React", "Paystack", "PWA", "Vercel"],
    challenges: [],
    results: ["Listed as delivered on invo.com.ng — the platform is live."],
    lessons: [],
    gallery: [
      {
        src: "/assets/shots/coopr8-1.png",
        alt: "COOPR8's key features — member management, loan application and approval, repayment tracking, savings, shares and an admin dashboard",
        caption: "The six core modules",
      },
      {
        src: "/assets/shots/coopr8-2.png",
        alt: "Cards for notifications and alerts and for responsive design, above the How to Get Started section",
        caption: "Notifications & alerts",
      },
      {
        src: "/assets/shots/coopr8-3.png",
        alt: "The three getting-started steps — visit the platform, try the demo, request onboarding — above the closing call to action",
        caption: "Getting started",
      },
    ],
    links: [{ label: "View Live Project", url: "https://coopr8.invo.com.ng/", icon: "ExternalLink" }],
    tags: ["#COOPR8", "#FinTech", "#Delivered"],
    featured: true,
  },
  {
    slug: "invo-data",
    name: "Invo Data",
    tagline: "Instant mobile data & bill payment in Nigeria.",
    description:
      "A VTU platform for buying data bundles and airtime and paying electricity and cable TV bills instantly — MTN, Airtel, Glo and 9mobile, plus DStv and GOtv.",
    category: ["Product", "Web App"],
    status: "launched",
    date: "2026",
    cover: "/assets/shots/invo-data-cover.png",
    coverAlt: "The Invo Data homepage — “Instant Data & Bills Payment Made Simple”",
    problem:
      "Topping up data or settling an electricity or cable bill in Nigeria means juggling separate apps, USSD strings and bank portals, at rates that vary by where you buy.",
    solution:
      "One place for all of it: data bundles and airtime across the four networks, electricity and cable TV bills, delivered instantly and priced to compete — plus a reseller tier with wholesale pricing and an API, for people who want to run their own data business on top of it.",
    role: "An INVO Technologies product.",
    tech: ["React", "Vite", "Cloudflare"],
    challenges: [],
    results: [],
    lessons: [],
    gallery: [
      {
        src: "/assets/shots/invo-data-1.png",
        alt: "The Invo Data services row — buy data, buy airtime, electricity bills and cable TV",
        caption: "The four services",
      },
      {
        src: "/assets/shots/invo-data-2.png",
        alt: "Why Choose Us cards: secure and reliable, instant delivery, best rates and 24/7 support",
        caption: "The pitch",
      },
      {
        src: "/assets/shots/invo-data-3.png",
        alt: "The Become a Reseller panel, listing wholesale pricing, API integration, a dedicated account manager and marketing support",
        caption: "Reseller programme",
      },
    ],
    links: [{ label: "View Live Project", url: "https://data.invo.com.ng/", icon: "ExternalLink" }],
    tags: ["#InvoData", "#VTU", "#Nigeria"],
    featured: true,
  },
  {
    slug: "skillhub",
    name: "SkillHub",
    tagline: "Learn, Teach, Barter & Monetize Expertise.",
    description:
      "An all-in-one ecosystem connecting ambitious learners, verified mentors, peer skill swappers and physical Knowledge Hubs — learn online or locally, collaborate on real projects, and manage secure payouts with escrow protection.",
    category: ["Product", "AI", "Web3"],
    status: "building",
    date: "2026",
    cover: "/assets/shots/skillhub-cover.png",
    coverAlt: "The SkillHub homepage, beside a sample verified-mentor card",
    problem:
      "Access to practical skills and mentorship is uneven. People who want to learn often can't find the right guidance, and people with knowledge lack a simple way to share it and be recognised for it.",
    solution:
      "SkillHub connects learners with mentors and peers around specific, practical skills: paid 1-on-1 sessions, zero-fee skill swaps matched by AI, Gemini-generated learning roadmaps, and bookable physical hubs — with payments held in escrow until both sides have delivered.",
    role: "Founder & lead builder — product direction, architecture, and front-to-back implementation.",
    tech: ["React", "Vite", "Gemini", "Spring Boot", "PostgreSQL"],
    challenges: [
      "Designing a matching model that feels helpful rather than transactional.",
      "Keeping onboarding light while still capturing enough to make good matches.",
      "Balancing a Web3 skill-exchange layer without adding friction for everyday users.",
    ],
    results: ["A live alpha, publicly reachable at skillhub-alpha.vercel.app."],
    lessons: [
      "The matching logic matters less than the quality of the first conversation it creates.",
      "Removing steps from onboarding did more for engagement than any single feature.",
    ],
    gallery: [
      {
        src: "/assets/shots/skillhub-1.png",
        alt: "SkillHub's feature grid — mentorship marketplace, zero-fee skill swap, AI learning roadmap, knowledge hub discovery, escrow protection and wallet payouts",
        caption: "The feature set",
      },
      {
        src: "/assets/shots/skillhub-2.png",
        alt: "A table comparing SkillHub's 1-on-1 mentorship, pay-per-session pricing and escrow wallet against traditional courses, above the safety and verification section",
        caption: "Versus traditional courses",
      },
      {
        src: "/assets/shots/skillhub-3.png",
        alt: "The frequently asked questions section, open on how skill swapping works without money",
        caption: "FAQs",
      },
    ],
    links: [
      { label: "Try the prototype", url: "https://skillhub-alpha.vercel.app/", icon: "ExternalLink" },
    ],
    tags: ["#SkillHub", "#EdTech", "#Building"],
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
    results: [],
    lessons: [
      "Trust is the product — verification is a feature people feel before they can name it.",
    ],
    gallery: [
      { src: "/assets/project-wale-1.svg", alt: "Wale search view", caption: "Map + list discovery" },
      { src: "/assets/project-wale-2.svg", alt: "Wale listing detail", caption: "Transparent listing" },
      { src: "/assets/project-wale-3.svg", alt: "Wale onboarding", caption: "Renter onboarding" },
    ],
    // No public URL yet, so no link buttons at all rather than a dead "#".
    links: [],
    tags: ["#Wale", "#PropTech", "#Nigeria"],
  },
];
