"use client";

import { MotionConfig } from "framer-motion";

/**
 * Makes every Framer Motion animation on the site respect the OS
 * "reduce motion" setting. CSS media queries can't reach JS-driven
 * animations, so this is the only place that fully covers them.
 */
export function MotionProvider({ children }: { children: React.ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
