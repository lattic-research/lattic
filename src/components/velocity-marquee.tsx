"use client";

import { useRef } from "react";
import { gsap, ScrollTrigger, useGSAP, prefersReducedMotion } from "@/lib/motion";

const ITEMS = [
  { text: "No lab needed", tone: "#FFB088" },
  { text: "Real data, real results", tone: "#93CDB6" },
  { text: "A mentor in your field", tone: "#E6D3A8" },
  { text: "Grades 9 to 12", tone: "#FFB088" },
  { text: "Demo Day in week 8", tone: "#93CDB6" },
  { text: "Starts April 2027", tone: "#E6D3A8" },
];

function Row() {
  return (
    <div className="flex shrink-0 items-center">
      {ITEMS.map((it) => (
        <span key={it.text} className="flex items-center">
          <span className="font-display px-7 text-[clamp(1.6rem,3.6vw,3rem)] leading-none font-normal whitespace-nowrap italic">
            {it.text}
          </span>
          <i aria-hidden="true" className="size-3 rounded-full" style={{ background: it.tone }} />
        </span>
      ))}
    </div>
  );
}

/** A band of key facts that drifts sideways, speeds up and leans with your scroll speed, and reverses when you scroll up. */
export function VelocityMarquee() {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const track = root.current!.querySelector<HTMLElement>("[data-track]")!;
      if (prefersReducedMotion()) return;
      const loop = gsap.to(track, { xPercent: -50, ease: "none", duration: 38, repeat: -1 });
      const skew = gsap.quickTo(track, "skewX", { duration: 0.5, ease: "power3.out" });
      let dir = 1;
      let settle: gsap.core.Tween | null = null;
      ScrollTrigger.create({
        trigger: root.current,
        start: "top bottom",
        end: "bottom top",
        onUpdate: (self) => {
          const v = self.getVelocity();
          dir = self.direction;
          const boost = 1 + Math.min(6, Math.abs(v) / 260);
          gsap.to(loop, { timeScale: dir * boost, duration: 0.25, overwrite: true });
          skew(gsap.utils.clamp(-14, 14, -v / 140));
          settle?.kill();
          settle = gsap.delayedCall(0.18, () => {
            gsap.to(loop, { timeScale: dir, duration: 1.2, ease: "power2.out", overwrite: true });
            skew(0);
          });
        },
      });
    },
    { scope: root },
  );

  return (
    <div ref={root} className="overflow-hidden border-y border-line bg-surface py-7" aria-hidden="true">
      <div data-track className="flex w-max will-change-transform">
        <Row />
        <Row />
      </div>
    </div>
  );
}
