"use client";

import { useEffect, useRef } from "react";
import { gsap, prefersReducedMotion } from "@/lib/motion";

const COLS = 19;
const ROWS = 12;
const GAP = 22;
const W = COLS * GAP;
const H = ROWS * GAP;
const DOT = 4.2;

// Resting column heights (0 to 1): the shape of a few real answers from the survey, side by side.
const BASE = [0.55, 0.8, 0.87, 0.7, 0.42, 0.57, 0.52, 0.35, 0.82, 0.49, 0.62, 0.4, 0.71, 0.3, 0.52, 0.47, 0.88, 0.6, 0.36];

const TONES = ["#B9A8FF", "#FFB088", "#7FE0BE"];

/** Mix two hex colours into a hex colour. */
function mix(a: string, b: string, t: number) {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return "#" + pa.map((v, i) => Math.round(v + (pb[i] - v) * t).toString(16).padStart(2, "0")).join("");
}

/**
 * A living dot chart for the survey page. Each column is a stack of dots, lit up to a height; the heights rest on the
 * shape of real answers and a slow wave rolls through them. The lit colour drifts from lilac to apricot to mint over
 * time. On screens with a mouse the chart tilts toward the cursor, the columns under it rise, and the dots nearest it
 * swell and glow.
 */
export function SurveyField() {
  const wrap = useRef<HTMLDivElement>(null);
  const svg = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const root = svg.current!;
    const tiltEl = wrap.current!;
    if (prefersReducedMotion()) return;
    const dots = [...root.querySelectorAll<SVGCircleElement>("circle")];
    const level = BASE.map((b) => b);
    const glow = dots.map(() => 0);
    const mouse = { x: 0, y: 0, on: false };
    const tilt = { x: 0, y: 0, tx: 0, ty: 0 };
    let visible = true;

    const onMove = (e: PointerEvent) => {
      const m = root.getScreenCTM();
      if (!m) return;
      const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse());
      mouse.x = p.x;
      mouse.y = p.y;
      const b = tiltEl.getBoundingClientRect();
      const inside = e.clientX > b.left - 100 && e.clientX < b.right + 100 && e.clientY > b.top - 100 && e.clientY < b.bottom + 100;
      mouse.on = inside;
      tilt.tx = inside ? gsap.utils.clamp(-1, 1, (e.clientX - (b.left + b.width / 2)) / (b.width / 1.2)) : 0;
      tilt.ty = inside ? gsap.utils.clamp(-1, 1, (e.clientY - (b.top + b.height / 2)) / (b.height / 1.2)) : 0;
    };
    const onLeave = () => {
      mouse.on = false;
      tilt.tx = tilt.ty = 0;
    };

    const tick = (time: number) => {
      if (!visible) return;
      // The lit colour drifts slowly around the three accents.
      const u = (time / 8) % 3;
      const k = Math.floor(u);
      const f = u - k;
      const top = mix(TONES[k], TONES[(k + 1) % 3], f * f * (3 - 2 * f));
      const low = "#B9A8FF";

      for (let c = 0; c < COLS; c++) {
        const wave = Math.sin(time * 1.1 - c * 0.42) * 0.12 + Math.sin(time * 0.37 + c * 0.9) * 0.06;
        let lift = 0;
        if (mouse.on) {
          const dx = (mouse.x - (c * GAP + GAP / 2)) / (GAP * 2.6);
          lift = Math.exp(-dx * dx) * 0.45;
        }
        const target = Math.min(1, Math.max(0.08, BASE[c] + wave + lift));
        level[c] += (target - level[c]) * 0.08;
        const litRows = level[c] * ROWS;

        for (let r = 0; r < ROWS; r++) {
          const i = c * ROWS + r;
          const el = dots[i];
          const fromBottom = ROWS - 1 - r;
          const lit = Math.min(1, Math.max(0, litRows - fromBottom));
          let g = 0;
          if (mouse.on) {
            const d = Math.hypot(mouse.x - (c * GAP + GAP / 2), mouse.y - (r * GAP + GAP / 2));
            if (d < 70) g = (1 - d / 70) ** 1.5;
          }
          glow[i] += (g - glow[i]) * 0.15;
          const cap = lit > 0 && litRows - fromBottom < 1.6;
          const colour = lit > 0 ? mix(low, top, Math.min(1, fromBottom / (ROWS * 0.85))) : "#2a2e37";
          el.setAttribute("fill", cap ? "#F4F1EC" : colour);
          el.setAttribute("r", (DOT * (0.55 + lit * 0.45) * (1 + glow[i] * 0.7)).toFixed(2));
          el.setAttribute("opacity", (lit > 0 ? 0.45 + lit * 0.55 : 0.55 + glow[i] * 0.45).toFixed(3));
        }
      }

      tilt.x += (tilt.tx - tilt.x) * 0.07;
      tilt.y += (tilt.ty - tilt.y) * 0.07;
      tiltEl.style.transform = `perspective(1000px) rotateY(${(tilt.x * 14).toFixed(2)}deg) rotateX(${(-tilt.y * 10).toFixed(2)}deg)`;
    };

    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(root);
    if (matchMedia("(pointer: fine)").matches) {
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
    <figure className="m-0 w-full max-w-[340px] justify-self-center sm:max-w-[420px] md:max-w-[460px]" aria-hidden="true">
      <div ref={wrap} className="will-change-transform">
        <svg ref={svg} viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full overflow-visible">
          {Array.from({ length: COLS * ROWS }, (_, i) => {
            const c = Math.floor(i / ROWS);
            const r = i % ROWS;
            const lit = ROWS - 1 - r < BASE[c] * ROWS;
            return <circle key={i} cx={c * GAP + GAP / 2} cy={r * GAP + GAP / 2} r={DOT} fill={lit ? "#B9A8FF" : "#2a2e37"} opacity={lit ? 0.85 : 0.55} />;
          })}
        </svg>
      </div>
    </figure>
  );
}
