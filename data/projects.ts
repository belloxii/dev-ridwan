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
      "A Nigerian software venture founded in 2020 and formally registered in 2026 to design, build and operate user-centred digital products, including cooperative finance and education technology solutions.",
    category: ["Product", "Web App"],
    status: "launched",
    date: "2020",
    cover: "/assets/shots/invo-cover.png",
    coverAlt: "The INVO Technologies homepage",
    problem:
      "Businesses and institutions need software that reflects their real workflows, supports different user roles and is practical for the people who use it.",
    solution:
      "INVO develops focused digital products for specific operational needs, with an emphasis on useful workflows, accessible interfaces and maintainable software.",
    role: "Founder and product lead.",
    tech: ["Java", "Spring Boot", "JavaScript", "React", "PostgreSQL", "REST APIs"],
    challenges: [],
    results: ["INVO Technologies was founded in 2020 and registered in Nigeria in August 2026.", "COOPR8 is deployed and operating as an INVO product."],
    lessons: [],
    gallery: [
      { src: "/assets/shots/invo-1.png", alt: "INVO Technologies homepage", caption: "Company homepage" },
      { src: "/assets/shots/invo-2.png", alt: "INVO Technologies product portfolio", caption: "Product portfolio" },
      { src: "/assets/shots/invo-3.png", alt: "INVO Technologies services", caption: "Services" },
    ],
    links: [{ label: "Visit INVO Technologies", url: "https://www.invoit.top/", icon: "Globe" }],
    tags: ["#INVO", "#Software", "#Nigeria"],
    featured: false,
  },
  // Existing project entries retained below.
