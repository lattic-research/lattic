"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { gsap, SplitText, useGSAP, prefersReducedMotion } from "@/lib/motion";
import { QUOTES } from "@/lib/content";
import { cn } from "@/lib/utils";

/** How long each quote stays before moving on. */
const DWELL_MS = 6000;

/**
 * Student quotes from the survey. Moves to the next quote every 6 seconds, with arrows to go back and forth.
 * Auto-advance pauses while you hover or focus it, when it's off screen or the tab is hidden, and never runs
 * with reduced motion on.
 */
export function QuoteSlider() {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const [visible, setVisible] = useState(false);
  const q = QUOTES[i];
  const n = QUOTES.length;
  const root = useRef<HTMLDivElement>(null);
  const quoteRef = useRef<HTMLQuoteElement>(null);

  const go = (next: number) => setI(((next % n) + n) % n);

  // Only auto-advance while it's on screen.
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.4 });
    io.observe(root.current!);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (paused || !visible || prefersReducedMotion()) return;
    const t = window.setTimeout(() => {
      if (document.visibilityState === "visible") setI((v) => (v + 1) % n);
    }, DWELL_MS);
    return () => window.clearTimeout(t);
  }, [i, paused, visible, n]);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      const split = SplitText.create(quoteRef.current!, { type: "words" });
      gsap.from(split.words, {
        autoAlpha: 0,
        y: 14,
        filter: "blur(10px)",
        duration: 0.8,
        ease: "expo.out",
        stagger: 0.025,
      });
      return () => split.revert();
    },
    { dependencies: [i], revertOnUpdate: true },
  );

  const running = !paused && visible;

  return (
    <div
      ref={root}
      className="grid gap-8 md:grid-cols-[220px_1fr] md:gap-10"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <p className="mt-2 text-mute">In students&apos; own words, from the survey</p>
      <figure className="m-0 min-w-0" aria-roledescription="carousel" aria-label="Student quotes">
        <blockquote
          key={i}
          ref={quoteRef}
          aria-live="polite"
          className="font-display min-h-[4.2em] max-w-[30ch] text-[clamp(1.6rem,3vw,2.4rem)] leading-[1.28] font-normal italic"
        >
          &ldquo;{q.text}&rdquo;
        </blockquote>
        <figcaption className="mt-5 font-medium text-apricot">{q.who}</figcaption>

        <div className="mt-7 flex flex-wrap items-center gap-x-4 gap-y-2">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => go(i - 1)}
              aria-label="Previous quote"
              className="grid size-11 place-items-center rounded-full border border-line text-paper transition-colors hover:border-apricot hover:text-apricot"
            >
              <ArrowLeft size={18} aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => go(i + 1)}
              aria-label="Next quote"
              className="grid size-11 place-items-center rounded-full border border-line bg-surface text-paper transition-colors hover:border-apricot hover:text-apricot"
            >
              <ArrowRight size={18} aria-hidden="true" />
            </button>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2" role="group" aria-label="Choose a quote">
            {QUOTES.map((_, j) => (
              <button
                key={j}
                type="button"
                aria-label={`Quote ${j + 1} of ${n}`}
                aria-current={i === j}
                onClick={() => setI(j)}
                className="py-3"
              >
                <span className="relative block h-1.5 w-6 overflow-hidden sm:w-9 rounded-full bg-line">
                  {/* The active dot fills up as the next quote approaches. */}
                  {i === j && (
                    <span
                      key={`${i}-${running}`}
                      className={cn("absolute inset-y-0 left-0 rounded-full bg-apricot", running ? "quote-fill" : "w-full")}
                      style={running ? { animationDuration: `${DWELL_MS}ms` } : undefined}
                    />
                  )}
                </span>
              </button>
            ))}
          </div>
        </div>
      </figure>
    </div>
  );
}
