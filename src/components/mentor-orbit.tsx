"use client";

import { useEffect, useRef } from "react";
import { gsap, prefersReducedMotion } from "@/lib/motion";

const W = 400;
const H = 380;
const C = { x: 200, y: 190 };
const RING = 128;
const PAGES = 6;
const SPARKS = 28;

/** Round for SVG attributes, so the server and browser render identical markup. */
const r2 = (v: number) => Math.round(v * 100) / 100;

const pagePos = (i: number, turn: number) => {
  const a = (Math.PI * 2 * i) / PAGES - Math.PI / 2 + turn;
  return { x: C.x + Math.cos(a) * RING, y: C.y + Math.sin(a) * RING };
};
const sparkPos = (i: number, turn: number) => {
  const a = (Math.PI * 2 * i) / SPARKS - turn * 0.6;
  const rr = 168 + ((i * 37) % 5) * 6;
  return { x: C.x + Math.cos(a) * rr, y: C.y + Math.sin(a) * rr };
};

/**
 * One mentor and their pod, alive. The pod's pages orbit the mentor slowly; feedback (mint) travels out along the
 * lines and work (apricot) travels in. On screens with a mouse the whole thing tilts toward the cursor, the pages
 * nearest it lean in, grow and light their line, and the outer specks part around it.
 */
export function MentorOrbit() {
  const wrap = useRef<HTMLDivElement>(null);
  const svg = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const root = svg.current!;
    const tiltEl = wrap.current!;
    if (prefersReducedMotion()) return;
    const pages = [...root.querySelectorAll<SVGGElement>("[data-page]")];
    const lines = [...root.querySelectorAll<SVGLineElement>("[data-line]")];
    const outs = [...root.querySelectorAll<SVGCircleElement>("[data-out]")];
    const ins = [...root.querySelectorAll<SVGCircleElement>("[data-in]")];
    const sparks = [...root.querySelectorAll<SVGCircleElement>("[data-spark]")];
    const halo = root.querySelector<SVGCircleElement>("[data-halo]")!;
    const near = pages.map(() => ({ f: 0, ox: 0, oy: 0 }));
    const sp = sparks.map(() => ({ ox: 0, oy: 0 }));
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
      const inside = e.clientX > b.left - 120 && e.clientX < b.right + 120 && e.clientY > b.top - 120 && e.clientY < b.bottom + 120;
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
      const turn = time * 0.07;
      let haloBoost = 0;
      pages.forEach((g, i) => {
        const p = pagePos(i, turn);
        const bob = Math.sin(time * 1.3 + i) * 3;
        let f = 0, px = 0, py = 0;
        if (mouse.on) {
          const dx = mouse.x - p.x, dy = mouse.y - p.y;
          const d = Math.hypot(dx, dy) || 1;
          if (d < 130) {
            f = (1 - d / 130) ** 1.5;
            px = (dx / d) * f * 16;
            py = (dy / d) * f * 16;
          }
        }
        const n = near[i];
        n.f += (f - n.f) * 0.12;
        n.ox += (px - n.ox) * 0.12;
        n.oy += (py - n.oy) * 0.12;
        haloBoost = Math.max(haloBoost, n.f);
        const x = p.x + n.ox;
        const y = p.y + n.oy + bob;
        g.setAttribute("transform", `translate(${x.toFixed(2)} ${y.toFixed(2)}) scale(${(1 + n.f * 0.35).toFixed(3)}) rotate(${(Math.sin(time * 0.8 + i * 2) * 4).toFixed(2)})`);
        g.style.setProperty("--lit", n.f.toFixed(3));
        const l = lines[i];
        l.setAttribute("x2", x.toFixed(2));
        l.setAttribute("y2", y.toFixed(2));
        l.setAttribute("stroke-opacity", (0.28 + n.f * 0.6).toFixed(3));
        // Feedback out (mint), work in (apricot), each on its own beat.
        const so = (time * 0.32 + i / PAGES) % 1;
        const si = (time * 0.27 + i / PAGES + 0.5) % 1;
        outs[i].setAttribute("cx", (C.x + (x - C.x) * so).toFixed(2));
        outs[i].setAttribute("cy", (C.y + (y - C.y) * so).toFixed(2));
        outs[i].setAttribute("opacity", Math.sin(Math.PI * so).toFixed(3));
        ins[i].setAttribute("cx", (x + (C.x - x) * si).toFixed(2));
        ins[i].setAttribute("cy", (y + (C.y - y) * si).toFixed(2));
        ins[i].setAttribute("opacity", Math.sin(Math.PI * si).toFixed(3));
      });

      sparks.forEach((el, i) => {
        const p = sparkPos(i, turn);
        let tx = 0, ty = 0;
        if (mouse.on) {
          const dx = p.x - mouse.x, dy = p.y - mouse.y;
          const d = Math.hypot(dx, dy) || 1;
          if (d < 90) {
            const f = (1 - d / 90) ** 1.4;
            tx = (dx / d) * f * 30;
            ty = (dy / d) * f * 30;
          }
        }
        const s = sp[i];
        s.ox += (tx - s.ox) * 0.1;
        s.oy += (ty - s.oy) * 0.1;
        el.setAttribute("cx", (p.x + s.ox).toFixed(2));
        el.setAttribute("cy", (p.y + s.oy).toFixed(2));
        el.setAttribute("opacity", (0.25 + 0.35 * (Math.sin(time * 1.7 + i * 1.3) + 1) / 2).toFixed(3));
      });

      const breathe = (Math.sin(time * 1.4) + 1) / 2;
      halo.setAttribute("r", (54 + breathe * 10 + haloBoost * 16).toFixed(2));
      halo.setAttribute("opacity", (0.1 + breathe * 0.06 + haloBoost * 0.12).toFixed(3));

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
    <figure className="m-0 w-full max-w-[320px] justify-self-center sm:max-w-[400px] md:max-w-[440px]">
      <div ref={wrap} className="will-change-transform">
        <svg ref={svg} viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full overflow-visible" role="img" aria-label="One mentor at the centre of a small pod of students.">
          <circle cx={C.x} cy={C.y} r="168" fill="none" stroke="#2a2e37" strokeDasharray="2 9" />
          <circle cx={C.x} cy={C.y} r="86" fill="none" stroke="#2a2e37" strokeDasharray="2 7" />
          {Array.from({ length: SPARKS }, (_, i) => {
            const p = sparkPos(i, 0);
            return <circle key={i} data-spark cx={r2(p.x)} cy={r2(p.y)} r={i % 4 ? 1.6 : 2.4} fill={["#FFB088", "#E6D3A8", "#93CDB6", "#F4F1EC"][i % 4]} opacity=".4" />;
          })}
          {Array.from({ length: PAGES }, (_, i) => {
            const p = pagePos(i, 0);
            return <line key={i} data-line x1={C.x} y1={C.y} x2={r2(p.x)} y2={r2(p.y)} stroke="#E6D3A8" strokeOpacity=".3" strokeWidth="1.5" />;
          })}
          {Array.from({ length: PAGES }, (_, i) => (
            <g key={i}>
              <circle data-out cx={C.x} cy={C.y} r="3.2" fill="#93CDB6" opacity="0" />
              <circle data-in cx={C.x} cy={C.y} r="3.2" fill="#FFB088" opacity="0" />
            </g>
          ))}
          <circle data-halo cx={C.x} cy={C.y} r="56" fill="#E6D3A8" opacity=".12" />
          <circle cx={C.x} cy={C.y} r="34" fill="#E6D3A8" opacity=".16" />
          <circle cx={C.x} cy={C.y} r="22" fill="#E6D3A8" />
          {Array.from({ length: PAGES }, (_, i) => {
            const p = pagePos(i, 0);
            return (
              <g key={i} data-page transform={`translate(${r2(p.x)} ${r2(p.y)})`} className="mentor-page">
                <rect x="-16" y="-20" width="32" height="40" rx="5" fill="#1C1F26" stroke="#FFB088" strokeWidth="1.5" />
                <line x1="-8" y1="-9" x2="8" y2="-9" stroke="#FFB088" strokeOpacity=".7" />
                <line x1="-8" y1="-1" x2="8" y2="-1" stroke="#FFB088" strokeOpacity=".7" />
                <line x1="-8" y1="7" x2="3" y2="7" stroke="#FFB088" strokeOpacity=".7" />
              </g>
            );
          })}
        </svg>
      </div>
      <figcaption className="mt-2 text-center text-[0.92rem] text-mute">One mentor, one small pod, the same people all 8 weeks</figcaption>
    </figure>
  );
}
