"use client";

import { useEffect, useRef } from "react";
import { CENTER, DOT_R, LOGO_DOTS, MARK_BOX } from "@/lib/logo";
import { gsap, prefersReducedMotion } from "@/lib/motion";

/** Mix two hex colours. */
function mix(a: string, b: string, t: number) {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return `rgb(${pa.map((v, i) => Math.round(v + (pb[i] - v) * t)).join(",")})`;
}

/**
 * The Lattic logo mark in the hero, alive:
 *  - a slow ripple runs out from the centre when idle;
 *  - the whole lattice tilts toward the cursor;
 *  - dots near the cursor push away, grow and light up apricot, with lilac on the edge of the reach;
 *  - with no cursor on it, a soft light wanders across the lattice on its own, and its colour slowly cycles through
 *    apricot, lilac and mint, so the mark is never quite the same twice.
 */

const CYCLE = ["#FFB088", "#B9A8FF", "#7FE0BE"];
/** The wandering light's colour at time t (seconds): a slow loop through the three accents. */
function cycleColor(t: number) {
  const u = (t / 9) % CYCLE.length;
  const i = Math.floor(u);
  const f = u - i;
  return mix(CYCLE[i], CYCLE[(i + 1) % CYCLE.length], f * f * (3 - 2 * f));
}
function toHex(rgb: string) {
  return "#" + rgb.slice(4, -1).split(",").map((v) => Number(v).toString(16).padStart(2, "0")).join("");
}
export function HeroLattice() {
  const wrap = useRef<HTMLDivElement>(null);
  const svg = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const root = svg.current!;
    const tiltEl = wrap.current!;
    const els = [...root.querySelectorAll<SVGCircleElement>("circle")];
    const reduced = prefersReducedMotion();
    const dots = LOGO_DOTS.map(([x, y, o]) => ({ x, y, o, d: Math.hypot(x - CENTER.x, y - CENTER.y), ox: 0, oy: 0, g: 0, w: 0 }));
    const mouse = { x: 0, y: 0, active: false };
    const tilt = { x: 0, y: 0, tx: 0, ty: 0 };
    let visible = true;

    const onMove = (e: PointerEvent) => {
      const m = root.getScreenCTM();
      if (!m) return;
      const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse());
      mouse.x = p.x;
      mouse.y = p.y;
      mouse.active = true;
      const r = tiltEl.getBoundingClientRect();
      tilt.tx = gsap.utils.clamp(-1, 1, (e.clientX - (r.left + r.width / 2)) / (r.width / 1.1));
      tilt.ty = gsap.utils.clamp(-1, 1, (e.clientY - (r.top + r.height / 2)) / (r.height / 1.1));
    };
    const onLeave = () => {
      mouse.active = false;
      tilt.tx = 0;
      tilt.ty = 0;
    };

    const tick = (time: number) => {
      if (!visible) return;
      const R = 150;
      // The wandering light: a slow Lissajous path over the mark, and a colour that cycles.
      const hot = toHex(cycleColor(time));
      const wx = CENTER.x + Math.sin(time * 0.37) * 190 + Math.sin(time * 0.11) * 60;
      const wy = CENTER.y + Math.sin(time * 0.29 + 1.3) * 170;
      dots.forEach((p, i) => {
        let tx = 0, ty = 0, g = 0, w = 0;
        if (!reduced) {
          const d = Math.hypot(p.x - wx, p.y - wy);
          if (d < 230) w = (1 - d / 230) ** 2 * (mouse.active ? 0.35 : 1);
        }
        if (mouse.active) {
          const dx = p.x - mouse.x, dy = p.y - mouse.y;
          const d = Math.hypot(dx, dy) || 1;
          if (d < R) {
            const f = (1 - d / R) ** 1.6;
            tx = (dx / d) * f * 40;
            ty = (dy / d) * f * 40;
            g = f;
          }
        }
        p.ox += (tx - p.ox) * 0.12;
        p.oy += (ty - p.oy) * 0.12;
        p.g += (g - p.g) * 0.1;
        p.w += (w - p.w) * 0.08;
        // Idle ripple: a soft wave travelling out from the centre.
        const wave = reduced ? 0 : (Math.sin(time * 2.2 - p.d / 38) + 1) / 2;
        const el = els[i];
        el.setAttribute("cx", (p.x + p.ox).toFixed(2));
        el.setAttribute("cy", (p.y + p.oy).toFixed(2));
        el.setAttribute("r", (DOT_R * (1 + wave * 0.14 + p.g * 0.8 + p.w * 0.3)).toFixed(2));
        el.setAttribute("opacity", Math.min(1, p.o * (0.78 + wave * 0.22) + p.g + p.w * 0.5).toFixed(3));
        el.setAttribute(
          "fill",
          p.g > 0.02
            ? p.g > 0.35
              ? mix("#B9A8FF", "#FFB088", Math.min(1, (p.g - 0.35) / 0.4))
              : mix("#F4F1EC", "#B9A8FF", p.g / 0.35)
            : p.w > 0.02
              ? mix("#F4F1EC", hot, Math.min(1, p.w * 1.1))
              : "#F4F1EC",
        );
      });

      tilt.x += (tilt.tx - tilt.x) * 0.07;
      tilt.y += (tilt.ty - tilt.y) * 0.07;
      tiltEl.style.transform = `perspective(1000px) rotateY(${(tilt.x * 16).toFixed(2)}deg) rotateX(${(-tilt.y * 12).toFixed(2)}deg)`;
    };

    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(root);
    if (matchMedia("(pointer: fine)").matches && !reduced) {
      window.addEventListener("pointermove", onMove, { passive: true });
      document.documentElement.addEventListener("pointerleave", onLeave);
    }
    gsap.ticker.add(tick);
    return () => {
      gsap.ticker.remove(tick);
      io.disconnect();
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <figure data-hero-art className="m-0 w-full max-w-[280px] justify-self-center sm:max-w-[360px] md:max-w-[440px]">
      <div ref={wrap} className="will-change-transform">
        <svg
          ref={svg}
          viewBox={`${MARK_BOX.x} ${MARK_BOX.y} ${MARK_BOX.w} ${MARK_BOX.h}`}
          className="block h-auto w-full overflow-visible"
          role="img"
          aria-label="The Lattic logo: a hexagonal lattice of dots"
        >
          {LOGO_DOTS.map(([x, y, o], i) => (
            <circle key={i} cx={x} cy={y} r={DOT_R} fill="#F4F1EC" opacity={o} />
          ))}
        </svg>
      </div>
    </figure>
  );
}
