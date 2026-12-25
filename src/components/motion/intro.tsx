"use client";

import { useRef } from "react";
import { CENTER, DOT_R, LOGO_DOTS, MARK_BOX, WORDMARK, WORD_BOX } from "@/lib/logo";
import { gsap, SplitText, useGSAP, lockScroll, unlockScroll, prefersReducedMotion, ScrollTrigger } from "@/lib/motion";

/** Plays once per visit (layout.tsx skips it on later loads, for links to a section, and for people who started on another page). Set when the intro finishes (not when it starts, so React's dev double-run
 *  doesn't skip it). Client-side navigation back to the home page then skips it. */
let played = false;

const ACCENTS = ["#FFB088", "#E6D3A8", "#93CDB6"];
const maxD = Math.max(...LOGO_DOTS.map(([x, y]) => Math.hypot(x - CENTER.x, y - CENTER.y)));

/**
 * The opening sequence on the home page (about 3 seconds):
 * 1. a short blank screen;
 * 2. the logo builds: the 52 lattice dots fly in from all over the screen in the accent colours and lock into the
 *    hexagon from the centre outwards, then a white ripple settles them;
 * 3. the stencil wordmark crashes in letter by letter while its outlines draw themselves, glitching through the accents;
 * 4. the mark shrinks into its place on the right of the hero, the wordmark flies into the nav, and the page appears.
 */
export function Intro() {
  const root = useRef<HTMLDivElement>(null);
  const tlRef = useRef<gsap.core.Timeline | null>(null);

  useGSAP(
    (_ctx, contextSafe) => {
      const el = root.current!;
      // Effects can be cleaned up before fonts load (React runs them twice in development). A cleaned-up run must
      // never start its timeline, or two timelines fight over the same dots.
      let alive = true;

      const revealHero = (delay: number) => {
        const title = document.querySelector<HTMLElement>("[data-hero-title]");
        if (title) {
          const split = SplitText.create(title, { type: "words,lines", mask: "lines" });
          split.masks.forEach((m) => gsap.set(m, { paddingBottom: "0.14em", marginBottom: "-0.14em" }));
          gsap.from(split.words, {
            yPercent: 115,
            duration: 1.1,
            ease: "expo.out",
            stagger: 0.045,
            delay,
            onComplete: () => split.revert(),
          });
        }
        gsap.from(document.querySelectorAll("[data-hero-reveal]"), { y: 28, autoAlpha: 0, duration: 0.9, ease: "expo.out", stagger: 0.07, delay: delay + 0.25 });
      };

      if (played || prefersReducedMotion() || document.documentElement.dataset.introSeen) {
        gsap.set(el, { display: "none" });
        if (!prefersReducedMotion()) document.fonts.ready.then(contextSafe!(() => alive && revealHero(0.05)));
        return () => {
          alive = false;
        };
      }
      lockScroll();

      const heroArt = document.querySelector<HTMLElement>("[data-hero-art]");
      gsap.set(heroArt, { autoAlpha: 0 });

      const start = contextSafe!(() => {
        if (!alive) return;
        const mark = el.querySelector<SVGSVGElement>("[data-intro-mark]")!;
        const word = el.querySelector<SVGSVGElement>("[data-intro-word]")!;
        const bg = el.querySelector<HTMLElement>("[data-intro-bg]")!;
        const dots = [...mark.querySelectorAll<SVGCircleElement>("circle")];
        const letters = [...word.querySelectorAll<SVGGElement>("[data-letter]")];
        const strokes = word.querySelectorAll("path");
        const R = gsap.utils.random;
        const mobile = window.innerWidth < 768;
        const delayFor = (i: number) => {
          const [x, y] = LOGO_DOTS[i];
          return (Math.hypot(x - CENTER.x, y - CENTER.y) / maxD) * 0.45;
        };

        gsap.set([mark, word], { autoAlpha: 1 });

        const tl = gsap.timeline({ delay: 0.2, onComplete: finish });
        tlRef.current = tl;
        // Dev only: lets you scrub the intro from the console with window.__introTl.
        if (process.env.NODE_ENV !== "production") (window as unknown as { __introTl: gsap.core.Timeline }).__introTl = tl;

        // 2. The mark builds from the centre outwards.
        dots.forEach((d, i) => {
          tl.from(
            d,
            {
              attr: { cx: CENTER.x + R(-900, 900), cy: CENTER.y + R(-700, 700), r: DOT_R * R(1.5, 3.2) },
              fill: gsap.utils.random(ACCENTS),
              opacity: 0,
              duration: 0.9,
              ease: "power3.out",
            },
            delayFor(i),
          );
        });
        // A white ripple settles the colours.
        dots.forEach((d, i) => {
          tl.to(d, { fill: "#F4F1EC", attr: { r: DOT_R * 1.35 }, duration: 0.12, ease: "power2.out" }, 0.95 + delayFor(i) * 0.5)
            .to(d, { attr: { r: DOT_R }, duration: 0.35, ease: "back.out(3)" }, 1.07 + delayFor(i) * 0.5);
        });

        // 3. The wordmark crashes in and draws itself.
        tl.addLabel("word", 0.55)
          .from(
            letters,
            {
              x: () => R(-260, 260),
              y: () => R(-180, 220),
              rotation: () => R(-70, 70),
              scale: () => R(0.3, 2.4),
              transformOrigin: "50% 50%",
              opacity: 0,
              duration: 0.75,
              ease: "expo.out",
              stagger: { each: 0.045, from: "random" },
            },
            "word",
          )
          .fromTo(strokes, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.8, ease: "power2.inOut", stagger: 0.03 }, "word")
          .to(strokes, { stroke: () => gsap.utils.random(ACCENTS), duration: 0.06, ease: "steps(1)", stagger: 0.01 }, "word+=0.72")
          .to(letters, { x: () => R(-6, 6), duration: 0.06, ease: "steps(1)" }, "<")
          .to(strokes, { stroke: "#F4F1EC", duration: 0.2 }, ">")
          .to(letters, { x: 0, duration: 0.3, ease: "elastic.out(1, 0.5)" }, "<");

        // 4. Hand-off: mark into the hero (or the nav on phones), wordmark into the nav.
        const rectDelta = (from: Element, to: Element | null) => {
          const a = from.getBoundingClientRect();
          const b = to?.getBoundingClientRect() ?? a;
          return { x: b.left - a.left, y: b.top - a.top, s: b.width / a.width };
        };
        let mk = { x: 0, y: 0, s: 1 };
        let wd = { x: 0, y: 0, s: 1 };
        tl.addLabel("handoff", "+=0.12")
          .add(() => {
            mk = rectDelta(mark, document.querySelector(mobile ? "[data-nav-mark] svg" : "[data-hero-art] svg"));
            wd = rectDelta(word, document.querySelector("[data-nav-wordmark] svg"));
          }, "handoff")
          .to(mark, { x: () => mk.x, y: () => mk.y, scale: () => mk.s, transformOrigin: "0 0", duration: 0.85, ease: "expo.inOut" }, "handoff")
          .to(word, { x: () => wd.x, y: () => wd.y, scale: () => wd.s, transformOrigin: "0 0", duration: 0.85, ease: "expo.inOut" }, "handoff")
          .to(bg, { autoAlpha: 0, duration: 0.6, ease: "power2.inOut" }, "handoff+=0.15")
          .add(() => revealHero(0), "handoff+=0.25")
          .to(heroArt, { autoAlpha: 1, duration: 0.15, ease: "none" }, "handoff+=0.8")
          .to([mark, word], { autoAlpha: 0, duration: 0.15, ease: "none" }, "handoff+=0.82");
      });

      function finish() {
        played = true;
        try {
          sessionStorage.setItem("lattic-intro", "1");
        } catch {}
        gsap.set(document.querySelector("[data-hero-art]"), { autoAlpha: 1 });
        gsap.set(el, { display: "none" });
        unlockScroll();
        ScrollTrigger.refresh();
      }

      document.fonts.ready.then(() => start());

      return () => {
        alive = false;
        if (document.documentElement.classList.contains("is-locked")) unlockScroll();
      };
    },
    { scope: root },
  );

  const skip = () => tlRef.current?.progress(1);

  return (
    <div ref={root} data-intro className="fixed inset-0 z-[100]">
      <div data-intro-bg className="absolute inset-0 bg-ink" />
      <div aria-hidden="true" className="absolute inset-0 flex flex-col items-center justify-center gap-[5vh] overflow-hidden">
        <svg
          data-intro-mark
          viewBox={`${MARK_BOX.x} ${MARK_BOX.y} ${MARK_BOX.w} ${MARK_BOX.h}`}
          className="invisible block h-[min(42vh,70vw)] w-auto overflow-visible"
        >
          {LOGO_DOTS.map(([x, y, o], i) => (
            <circle key={i} cx={x} cy={y} r={DOT_R} fill="#F4F1EC" opacity={o} />
          ))}
        </svg>
        <svg
          data-intro-word
          viewBox={`${WORD_BOX.x} ${WORD_BOX.y} ${WORD_BOX.w} ${WORD_BOX.h}`}
          className="invisible block w-[min(46vh,78vw)] overflow-visible"
        >
          {WORDMARK.map((l, i) => (
            <g key={i} data-letter>
              {l.paths.map((d, j) => (
                <path
                  key={j}
                  d={d}
                  pathLength={1}
                  strokeDasharray="1"
                  fill="none"
                  stroke="#F4F1EC"
                  strokeWidth={2.4}
                  strokeLinejoin="miter"
                />
              ))}
            </g>
          ))}
        </svg>
      </div>
      <button
        type="button"
        onClick={skip}
        className="absolute right-5 bottom-5 rounded-lg px-3 py-2 text-[0.85rem] text-mute transition-colors hover:text-paper"
      >
        Skip intro
      </button>
    </div>
  );
}
