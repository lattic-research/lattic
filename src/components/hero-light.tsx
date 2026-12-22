"use client";

import { useEffect, useRef } from "react";
import { gsap, prefersReducedMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";

/**
 * The light behind a hero. Three soft colour fields (apricot, lilac, mint) drift on long, out-of-step loops, so the
 * light is never quite the same twice, with a slowly turning aurora under them. On screens with a mouse, a soft
 * spotlight follows the cursor across the hero. Everything here only moves (transform) or fades (opacity).
 *
 * Put it as the first child of a `relative overflow-hidden` hero; it tracks the pointer over that parent.
 */
export function HeroLight({ className, intensity = 1 }: { className?: string; intensity?: number }) {
  const root = useRef<HTMLDivElement>(null);
  const spot = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current!;
    const host = el.parentElement!;
    const light = spot.current!;
    if (prefersReducedMotion() || !matchMedia("(pointer: fine)").matches) return;

    const p = { x: 0, y: 0, tx: 0, ty: 0, o: 0, to: 0 };
    let visible = true;
    const onMove = (e: PointerEvent) => {
      const r = host.getBoundingClientRect();
      p.tx = e.clientX - r.left;
      p.ty = e.clientY - r.top;
      if (p.o === 0) {
        p.x = p.tx;
        p.y = p.ty;
      }
      p.to = 1;
    };
    const onLeave = () => (p.to = 0);
    const tick = () => {
      if (!visible) return;
      p.x += (p.tx - p.x) * 0.08;
      p.y += (p.ty - p.y) * 0.08;
      p.o += (p.to - p.o) * 0.06;
      light.style.transform = `translate3d(${(p.x - 320).toFixed(1)}px, ${(p.y - 320).toFixed(1)}px, 0)`;
      light.style.opacity = (p.o * 0.9).toFixed(3);
    };
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(host);
    host.addEventListener("pointermove", onMove, { passive: true });
    host.addEventListener("pointerleave", onLeave);
    gsap.ticker.add(tick);
    return () => {
      gsap.ticker.remove(tick);
      io.disconnect();
      host.removeEventListener("pointermove", onMove);
      host.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <div ref={root} aria-hidden="true" className={cn("pointer-events-none absolute inset-0 overflow-hidden", className)}
      style={{
        opacity: intensity,
        // Fade out at the top and bottom, so the light never ends on a hard edge.
        maskImage: "linear-gradient(to bottom, transparent, #000 22%, #000 78%, transparent)",
        WebkitMaskImage: "linear-gradient(to bottom, transparent, #000 22%, #000 78%, transparent)",
      }}
    >
      {/* Aurora: a blurred colour wheel turning very slowly, faded out toward the edges. */}
      <div className="hl-aurora absolute top-1/2 left-[62%] size-[min(1100px,140vw)] -translate-x-1/2 -translate-y-1/2" />
      {/* Drifting colour fields. */}
      <div className="hl-orb hl-orb-a" />
      <div className="hl-orb hl-orb-b" />
      <div className="hl-orb hl-orb-c" />
      {/* Cursor spotlight. */}
      <div
        ref={spot}
        className="absolute top-0 left-0 size-[640px] opacity-0 will-change-transform"
        style={{
          background:
            "radial-gradient(closest-side, rgba(255,176,136,.16), rgba(185,168,255,.08) 45%, transparent 75%)",
        }}
      />
      {/* A faint vignette keeps the text side calm. */}
      <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(12,13,16,.55),rgba(12,13,16,0)_45%)]" />
    </div>
  );
}
