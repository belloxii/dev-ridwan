import type { Profile } from "@/lib/types";

/**
 * ─────────────────────────────────────────────────────────────
 *  THE ONE FILE TO EDIT WITH YOUR REAL INFORMATION.
 *  Everything about "you" flows from this object. Replace the
 *  placeholder values below and the whole site updates.
 * ─────────────────────────────────────────────────────────────
 */
export const profile: Profile = {
  name: "Ridwan",
  handle: "@ridwan",
  headline: "Builder • Product Thinker • Tech Enthusiast",
  location: "Nigeria",
  locationFlag: "🇳🇬",
  status: "Currently building",
  statusLive: true,
  bio: "I build technology products that solve real problems, experiment with new ideas, and document what I learn along the way.",
  longBio:
    "I'm a builder and product thinker focused on turning ideas into practical, useful products. I care about the space where technology meets real human problems — learning access, housing, opportunity — and I like moving fast from a rough idea to something people can actually use. Most of what I know, I learned by building, breaking, and rebuilding in public.",
  avatar: "/assets/avatar.svg",
  avatarAlt: "Ridwan's profile picture",
  cover: "/assets/cover.svg",
  stats: {
    projects: 12,
    products: 5,
    collaborations: 8,
    hackathons: 6,
    yearsBuilding: "3+",
  },
  now: [
    { label: "Building", value: "SkillHub", detail: "Learning, mentorship & skill exchange", icon: "Hammer" },
    { label: "Learning", value: "AI & Product Development", detail: "Advanced product craft", icon: "Brain" },
    { label: "Exploring", value: "Autonomous Agents + Web3", detail: "Where the next products live", icon: "Compass" },
    { label: "Open to", value: "Collaborations + Opportunities", detail: "Partnerships & meaningful work", icon: "Handshake" },
  ],
  socials: [
    { label: "Website", handle: "invo.com.ng", url: "https://www.invo.com.ng/", icon: "Globe" },
    { label: "LinkedIn", handle: "in/RidwanBA", url: "https://www.linkedin.com/in/RidwanBA", icon: "Linkedin" },
    { label: "X", handle: "@belloxii", url: "https://www.x.com/belloxii", icon: "Twitter" },
    // wa.me wants the number in full international form with no +, spaces or
    // leading zero: 0810 123 7991 in Nigeria (+234) becomes 2348101237991.
    { label: "WhatsApp", handle: "Chat on WhatsApp", url: "https://wa.me/2348101237991", icon: "WhatsApp" },
  ],
  /**
   * Left empty on purpose: no email address was ever given for this site, and
   * guessing one (`hello@invo.com.ng`) would put a possibly-dead address in front
   * of people trying to get in touch. Nothing public renders this field, so an
   * empty value costs nothing — fill it in at /me → Profile if you want it back
   * in the contact list.
   */
  email: "",
  contact: {
    availability: "Open to collaborations, partnerships & opportunities",
    responseTime: "Usually replies within a day",
    collaboration: "Product building, hackathon teams, early-stage ideas",
  },
  featuredProjectSlug: "skillhub",
};
