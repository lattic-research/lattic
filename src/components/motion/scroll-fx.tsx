"use client";

import { gsap, ScrollTrigger, SplitText, useGSAP, prefersReducedMotion } from "@/lib/motion";

/**
 * Mount once at the end of each page (so it runs after that page has hydrated).
 * Page-wide scroll effects, driven by data attributes so server components can opt in:
 *   data-split          heading: lines rise out of a mask
 *   data-up             element rises and fades in
 *   data-stagger        children rise in one after another
 *   data-parallax="80"  moves 80px against the scroll (negative = with it); data-parallax-start="top" for the hero
 *   data-count          "80%" style numbers count up
 *   data-scrub-words    a statement whose words light up one by one as you scroll
 *   data-bars           bar charts: [data-bar] children grow from the left
 *   data-magnetic       buttons lean toward the pointer
 */
export function ScrollFx() {
  useGSAP(
    (_ctx, contextSafe) => {
      if (prefersReducedMotion()) return;
      let alive = true;
      const cleanups: (() => void)[] = [];

      const setup = contextSafe!(() => {
        if (!alive) return;

        document.querySelectorAll<HTMLElement>("[data-split]").forEach((el) => {
          const split = SplitText.create(el, { type: "lines", mask: "lines" });
          // Give each line mask room for descenders (g, p, y) so they aren't clipped.
          split.masks.forEach((m) => gsap.set(m, { paddingBottom: "0.14em", marginBottom: "-0.14em" }));
          gsap.from(split.lines, {
            yPercent: 110,
            duration: 1.15,
            ease: "expo.out",
            stagger: 0.09,
            scrollTrigger: { trigger: el, start: "top 88%", once: true },
            // Un-split once revealed, so the heading reflows naturally if the window is resized or rotated.
            onComplete: () => split.revert(),
          });
        });

        document.querySelectorAll<HTMLElement>("[data-up]").forEach((el) => {
          gsap.from(el, {
            y: 44,
            autoAlpha: 0,
            duration: 1.1,
            ease: "expo.out",
            scrollTrigger: { trigger: el, start: "top 90%", once: true },
          });
        });

        document.querySelectorAll<HTMLElement>("[data-stagger]").forEach((el) => {
          gsap.from(el.children, {
            y: 36,
            autoAlpha: 0,
            duration: 1,
            ease: "expo.out",
            stagger: 0.08,
            scrollTrigger: { trigger: el, start: "top 88%", once: true },
          });
        });

        document.querySelectorAll<HTMLElement>("[data-scrub-words]").forEach((el) => {
          const split = SplitText.create(el, { type: "words" });
          gsap.fromTo(
            split.words,
            { opacity: 0.14, color: "#FFB088" },
            {
              opacity: 1,
              color: "#F4F1EC",
              ease: "none",
              stagger: 0.12,
              scrollTrigger: { trigger: el, start: "top 78%", end: "bottom 40%", scrub: true },
            },
          );
        });

        document.querySelectorAll<HTMLElement>("[data-parallax]").forEach((el) => {
          const speed = Number(el.dataset.parallax) || 60;
          if (el.dataset.parallaxStart === "top") {
            gsap.fromTo(
              el,
              { y: 0 },
              {
                y: speed,
                ease: "none",
                scrollTrigger: { trigger: el.closest("header,section") ?? el, start: "top top", end: "bottom top", scrub: true },
              },
            );
          } else {
            gsap.fromTo(
              el,
              { y: -speed },
              { y: speed, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true } },
            );
          }
        });

        document.querySelectorAll<HTMLElement>("[data-count]").forEach((el) => {
          const m = el.textContent?.match(/^([^\d]*)([\d.]+)(.*)$/);
          if (!m) return;
          const [, pre, num, post] = m;
          const decimals = num.includes(".") ? num.split(".")[1].length : 0;
          const obj = { v: 0 };
          gsap.to(obj, {
            v: Number(num),
            duration: 1.6,
            ease: "power3.out",
            scrollTrigger: { trigger: el, start: "top 90%", once: true },
            onUpdate: () => {
              el.textContent = `${pre}${obj.v.toFixed(decimals)}${post}`;
            },
          });
        });

        document.querySelectorAll<HTMLElement>("[data-bars]").forEach((el) => {
          gsap.from(el.querySelectorAll("[data-bar]"), {
            scaleX: 0,
            transformOrigin: "left center",
            duration: 1.3,
            ease: "expo.out",
            stagger: 0.07,
            scrollTrigger: { trigger: el, start: "top 85%", once: true },
          });
        });

        if (matchMedia("(pointer: fine)").matches) {
          document.querySelectorAll<HTMLElement>("[data-magnetic]").forEach((el) => {
            const xTo = gsap.quickTo(el, "x", { duration: 0.5, ease: "power3.out" });
            const yTo = gsap.quickTo(el, "y", { duration: 0.5, ease: "power3.out" });
            const move = (e: PointerEvent) => {
              const r = el.getBoundingClientRect();
              xTo((e.clientX - (r.left + r.width / 2)) * 0.28);
              yTo((e.clientY - (r.top + r.height / 2)) * 0.36);
            };
            const leave = () => {
              gsap.to(el, { x: 0, y: 0, duration: 0.9, ease: "elastic.out(1, 0.4)" });
            };
            el.addEventListener("pointermove", move);
            el.addEventListener("pointerleave", leave);
            cleanups.push(() => {
              el.removeEventListener("pointermove", move);
              el.removeEventListener("pointerleave", leave);
            });
          });
        }

        ScrollTrigger.refresh();
      });

      document.fonts.ready.then(() => setup());

      return () => {
        alive = false;
        cleanups.forEach((fn) => fn());
      };
    },
    { dependencies: [] },
  );

  return null;
}
