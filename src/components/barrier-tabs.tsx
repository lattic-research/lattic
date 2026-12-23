"use client";

import { useRef, useState } from "react";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/motion";
import { BARRIERS } from "@/lib/content";
import { cn, tabKeys } from "@/lib/utils";
import { ButtonLink } from "./primitives";

export function BarrierTabs() {
  const [active, setActive] = useState(0);
  const b = BARRIERS[active];
  const panel = useRef<HTMLDivElement>(null);
  const first = useRef(true);

  useGSAP(
    () => {
      if (first.current) {
        first.current = false;
        return;
      }
      if (prefersReducedMotion()) return;
      const stat = panel.current!.querySelector<HTMLElement>("[data-stat]")!;
      const target = parseFloat(stat.textContent ?? "0");
      const obj = { v: 0 };
      gsap.to(obj, { v: target, duration: 0.9, ease: "power3.out", onUpdate: () => (stat.textContent = `${Math.round(obj.v)}%`) });
      gsap.from(panel.current!.querySelectorAll("[data-anim]"), { y: 20, autoAlpha: 0, duration: 0.7, ease: "expo.out", stagger: 0.05 });
    },
    { dependencies: [active], scope: panel },
  );

  return (
    <div className="mt-10">
      <div role="tablist" aria-label="Barriers students named" className="-mx-4 min-[360px]:-mx-6 flex gap-2 overflow-x-auto px-4 min-[360px]:px-6 pb-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0">
        {BARRIERS.map((item, i) => (
          <button
            key={item.id}
            role="tab"
            type="button"
            id={`bar-tab-${item.id}`}
            aria-selected={i === active}
            tabIndex={i === active ? 0 : -1}
            onKeyDown={(e) => tabKeys(e, i, BARRIERS.length, setActive)}
            aria-controls="bar-panel"
            onClick={() => setActive(i)}
            className={cn(
              "shrink-0 rounded-[10px] border px-[1.1rem] py-3 text-[0.95rem] leading-none font-medium whitespace-nowrap transition-colors",
              i === active ? "border-paper bg-paper text-ink" : "border-line bg-surface text-mute hover:text-paper",
            )}
          >
            {item.tab}
          </button>
        ))}
      </div>

      <div
        ref={panel}
        id="bar-panel"
        role="tabpanel"
        aria-labelledby={`bar-tab-${b.id}`}
        className="mt-6 grid overflow-hidden rounded-[20px] border border-line md:grid-cols-2"
      >
        <div className="bg-surface p-7 md:p-10">
          <p className="text-[0.9rem] font-medium text-mute">What students told us</p>
          <p data-stat data-count className="font-display mt-3 text-[3.4rem] leading-none font-medium text-apricot">{b.stat}</p>
          <p data-anim className="mt-2 text-lg text-paper">{b.statText}</p>
          <p data-anim className="mt-5 max-w-[46ch] text-soft">{b.detail}</p>
        </div>
        <div className="border-t border-line bg-surface-2 p-7 md:border-t-0 md:border-l md:p-10">
          <p className="text-[0.9rem] font-medium text-mint">How Lattic helps</p>
          <h3 data-anim className="font-display mt-3 text-[1.75rem] leading-[1.15] font-medium">{b.answerTitle}</h3>
          <p data-anim className="mt-4 max-w-[48ch] text-soft">{b.answer}</p>
          <p className="mt-6 rounded-xl border border-sand/25 bg-sand/[0.08] px-4 py-3.5 text-[0.98rem] text-[#f5ecd8]">
            <span className="font-semibold text-sand">What changes for you: </span>
            {b.change}
          </p>
          <ButtonLink href="/waitlist" className="mt-7">
            Join the waitlist
          </ButtonLink>
        </div>
      </div>
    </div>
  );
}
