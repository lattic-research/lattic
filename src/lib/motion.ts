import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { ScrambleTextPlugin } from "gsap/ScrambleTextPlugin";
import { useGSAP } from "@gsap/react";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger, SplitText, ScrambleTextPlugin, useGSAP);
}

// Leaving a page mid-animation is normal here, so missing targets are not worth a console warning.
gsap.config({ nullTargetWarn: false });

export { gsap, ScrollTrigger, SplitText, useGSAP };

/** Whether scrolling is locked (while the intro plays). Native scrolling only: no smooth-scroll library. */
export const motion = { locked: false };

export function lockScroll() {
  motion.locked = true;
  document.documentElement.classList.add("is-locked");
}

export function unlockScroll() {
  motion.locked = false;
  document.documentElement.classList.remove("is-locked");
}

export const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
