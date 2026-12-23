"use client";

import { useRef, useState } from "react";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/motion";
import { LATTICE_VIEWS } from "@/lib/content";
import { Dot, toneColor } from "./primitives";
import { cn, tabKeys } from "@/lib/utils";

const COLS = 10;
const ROWS = 10; // about one dot for every 1% of the students surveyed

export function SurveyLattice() {
  const [active, setActive] = useState(0);
  const view = LATTICE_VIEWS[active];
  const svgRef = useRef<SVGSVGElement>(null);

  // The dots start scattered and drift into the lattice as the section scrolls in (scrubbed, so it reverses).
  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      const dots = svgRef.current!.querySelectorAll("circle");
      gsap.from(dots, {
        x: () => gsap.utils.random(-320, 320),
        y: () => gsap.utils.random(-220, 260),
        scale: () => gsap.utils.random(0, 1.8),
        opacity: 0,
        transformOrigin: "50% 50%",
        ease: "power3.out",
        stagger: { each: 0.004, from: "random" },
        scrollTrigger: { trigger: svgRef.current, start: "top 95%", end: "center 55%", scrub: 1 },
      });
    },
    { scope: svgRef },
  );

  const fills: string[] = [];
  view.groups.forEach((g) => {
    for (let i = 0; i < g.dots; i++) fills.push(toneColor[g.tone]);
  });

  return (
    <div>
      <div role="tablist" aria-label="Survey questions" className="-mx-4 min-[360px]:-mx-6 mt-9 flex gap-2 overflow-x-auto px-4 min-[360px]:px-6 pb-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0">
        {LATTICE_VIEWS.map((v, i) => (
          <button
            key={v.id}
            role="tab"
            type="button"
            id={`lat-tab-${v.id}`}
            aria-selected={i === active}
            tabIndex={i === active ? 0 : -1}
            onKeyDown={(e) => tabKeys(e, i, LATTICE_VIEWS.length, setActive)}
            aria-controls="lat-panel"
            onClick={() => setActive(i)}
            className={cn(
              "shrink-0 rounded-[10px] border px-[1.1rem] py-3 text-[0.95rem] leading-none font-medium whitespace-nowrap transition-colors",
              i === active ? "border-paper bg-paper text-ink" : "border-line bg-surface text-mute hover:border-[#3b404b] hover:text-paper",
            )}
          >
            {v.tab}
          </button>
        ))}
      </div>

      <div
        id="lat-panel"
        role="tabpanel"
        aria-labelledby={`lat-tab-${view.id}`}
        className="mt-8 grid items-center gap-10 rounded-[20px] border border-line bg-surface p-6 md:grid-cols-[1.15fr_1fr] md:gap-14 md:p-10"
      >
        <svg ref={svgRef} viewBox="0 0 366 350" className="mx-auto block h-auto w-full max-w-[430px] overflow-visible" role="img" aria-label={view.groups.map((g) => `${g.pct}% ${g.label}`).join(", ")}>
          {Array.from({ length: COLS * ROWS }, (_, k) => {
            const r = Math.floor(k / COLS);
            const c = k % COLS;
            return (
              <circle
                key={k}
                cx={22 + c * 34 + (r % 2 ? 17 : 0)}
                cy={22 + r * 34}
                r={11}
                fill={fills[k]}
                style={{ transition: "fill .5s ease", transitionDelay: `${k * 2}ms` }}
              />
            );
          })}
        </svg>

        <div aria-live="polite">
          <h3 className="font-display text-[clamp(1.5rem,2.6vw,2.1rem)] leading-[1.12] font-medium">{view.headline}</h3>
          <ul className="mt-6 grid gap-3 text-soft">
            {view.groups.map((g) => (
              <li key={g.label} className="grid grid-cols-[12px_4ch_1fr] items-center gap-3">
                <Dot tone={g.tone} className="size-3" />
                <b className="font-semibold text-paper">{g.pct}%</b>
                <span>{g.label}</span>
              </li>
            ))}
          </ul>
          <p className="mt-6 rounded-xl border border-mint/25 bg-mint/[0.08] px-[18px] py-4 text-[#dff6ee]">
            <strong className="font-semibold text-mint">How Lattic helps: </strong>
            {view.answer}
          </p>
          <p className="mt-3.5 text-[0.85rem] text-mute">{view.note}</p>
        </div>
      </div>
    </div>
  );
}
