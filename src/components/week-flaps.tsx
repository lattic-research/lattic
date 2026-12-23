"use client";

import { useEffect, useRef } from "react";
import { WEEKS } from "@/lib/content";

/**
 * The 8 weeks. Each week arrives as a small coloured "Week N" pill that tumbles in from below, swells into a solid
 * card in its place, then the colour drains away to show what happens that week.
 *
 * Big screens (the `deal` variant in globals.css, same query as DEAL_QUERY): the section pins and the pills arrive one
 * after another as you scroll, several in the air at once. Everything else (phones, tablets, short laptop screens):
 * a normal list, and each card plays the same sequence once when it scrolls into view.
 * Per frame, only transform, clip-path and two opacities change, on at most a handful of cards.
 */
const DEAL_QUERY = "(min-width: 1200px) and (min-height: 720px) and (prefers-reduced-motion: no-preference)";

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (t: number) => t * t * (3 - 2 * t);
const outCubic = (t: number) => 1 - (1 - t) ** 3;
const inOutCubic = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

const TONES = ["#FFB088", "#FFB088", "#FFB088", "#E6D3A8", "#E6D3A8", "#E6D3A8", "#93CDB6", "#93CDB6"];
const RADIUS = 18;

type Geo = { w: number; h: number; bx: number; by: number; bw: number; bh: number };

/** Draw one card at progress t (0 = not yet arrived, 1 = settled). fx/fy: where the pill starts, relative to its place. */
function paint(el: HTMLElement, fill: HTMLElement, g: Geo, t: number, fx: number, fy: number, spin: number) {
  if (t <= 0) {
    el.style.opacity = "0";
    return;
  }
  el.style.opacity = "1";
  if (t >= 1) {
    el.style.transform = "";
    el.style.clipPath = "";
    el.style.zIndex = "";
    fill.style.opacity = "0";
    return;
  }
  const f = outCubic(clamp(t / 0.5)); // flight
  const grow = inOutCubic(clamp((t - 0.48) / 0.27)); // pill swells into the card
  const reveal = smooth(clamp((t - 0.72) / 0.28)); // colour drains away

  const x = fx * (1 - f);
  const y = fy * (1 - f) - Math.sin(Math.PI * f) * 46;
  const rot = spin * (1 - f) ** 1.2 + Math.sign(spin) * -4 * (1 - grow) * f;
  const scale = 1 + 0.4 * (1 - grow);
  el.style.transformOrigin = `${(g.bx + g.bw / 2).toFixed(1)}px ${(g.by + g.bh / 2).toFixed(1)}px`;
  el.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) rotate(${rot.toFixed(2)}deg) scale(${scale.toFixed(3)})`;

  const k = 1 - grow;
  const top = g.by * k;
  const left = g.bx * k;
  const right = (g.w - g.bx - g.bw) * k;
  const bottom = (g.h - g.by - g.bh) * k;
  const r = g.bh / 2 + (RADIUS - g.bh / 2) * grow;
  el.style.clipPath = `inset(${top.toFixed(1)}px ${right.toFixed(1)}px ${bottom.toFixed(1)}px ${left.toFixed(1)}px round ${r.toFixed(1)}px)`;
  el.style.zIndex = "2";
  fill.style.opacity = (1 - reveal).toFixed(3);
}

export function WeekFlaps() {
  const section = useRef<HTMLElement>(null);
  const title = useRef<HTMLDivElement>(null);
  const bloom = useRef<HTMLDivElement>(null);
  const grid = useRef<HTMLOListElement>(null);

  useEffect(() => {
    const sec = section.current!;
    const list = grid.current!;
    const cards = [...list.querySelectorAll<HTMLLIElement>("[data-flap]")];
    const fills = cards.map((c) => c.querySelector<HTMLElement>("[data-fill]")!);
    const labels = cards.map((c) => c.querySelector<HTMLElement>("[data-fill-label]")!);
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const mq = matchMedia(DEAL_QUERY);
    let geo: Geo[] = [];
    let cleanup = () => {};

    const measure = () => {
      geo = cards.map((c, i) => ({
        w: c.offsetWidth,
        h: c.offsetHeight,
        bx: labels[i].offsetLeft,
        by: labels[i].offsetTop,
        bw: labels[i].offsetWidth,
        bh: labels[i].offsetHeight,
      }));
    };

    const reset = () => {
      cards.forEach((c, i) => {
        c.style.cssText = "";
        fills[i].style.opacity = "0";
      });
      if (title.current) title.current.style.cssText = "";
      if (bloom.current) bloom.current.style.opacity = "";
    };

    // Phones and smaller screens: each card plays the sequence once, when it scrolls into view.
    const startList = () => {
      if (reduced) return () => {};
      list.classList.add("flaps-armed");
      measure();
      const rafs = new Map<number, number>();
      const play = (i: number) => {
        const start = performance.now();
        const fx = (i % 2 ? -1 : 1) * Math.min(90, geo[i].w * 0.25);
        const spin = i % 2 ? 18 : -22;
        const tick = (now: number) => {
          const t = clamp((now - start) / 1300);
          paint(cards[i], fills[i], geo[i], t, fx, 170, spin);
          if (t < 1) rafs.set(i, requestAnimationFrame(tick));
        };
        rafs.set(i, requestAnimationFrame(tick));
      };
      const io = new IntersectionObserver(
        (entries) =>
          entries.forEach((e) => {
            if (!e.isIntersecting) return;
            io.unobserve(e.target);
            play(cards.indexOf(e.target as HTMLLIElement));
          }),
        { rootMargin: "0px 0px -15% 0px" },
      );
      cards.forEach((c) => io.observe(c));
      const ro = new ResizeObserver(measure);
      ro.observe(list);
      return () => {
        io.disconnect();
        ro.disconnect();
        rafs.forEach((id) => cancelAnimationFrame(id));
        list.classList.remove("flaps-armed");
        reset();
      };
    };

    // Big screens: one pinned screen; the pills arrive one after another as you scroll.
    const startDeal = () => {
      let W = 0;
      let H = 0;
      let cells: { x: number; y: number }[] = [];
      let P = -1;
      let then = performance.now();
      let raf = 0;
      let running = false;
      let visible = true;

      const layout = () => {
        measure();
        const pane = list.parentElement!;
        W = pane.clientWidth;
        H = pane.clientHeight;
        // Badge centres, relative to the pinned screen (transforms don't affect offsets).
        cells = cards.map((c, i) => ({
          x: list.offsetLeft + c.offsetLeft + geo[i].bx + geo[i].bw / 2,
          y: list.offsetTop + c.offsetTop + geo[i].by + geo[i].bh / 2,
        }));
      };

      const frame = (now: number) => {
        const dt = Math.min(0.05, (now - then) / 1000);
        then = now;
        const rect = sec.getBoundingClientRect();
        const target = clamp(-rect.top / Math.max(1, rect.height - H));
        P = P < 0 ? target : P + (target - P) * (1 - Math.exp(-dt * 12));

        if (title.current) {
          const q = clamp(P - 0.02, 0, 0.12);
          title.current.style.opacity = String(clamp(1 - (P - 0.02) * 9));
          title.current.style.transform = `translate3d(0, ${(-q * 0.55 * H).toFixed(1)}px, 0)`;
        }

        const n = cards.length;
        const START = 0.08;
        const DUR = 0.3;
        const STEP = (0.92 - START - DUR) / (n - 1);
        let landed = 0;
        cards.forEach((el, i) => {
          const t = clamp((P - START - i * STEP) / DUR);
          // Pills rise from the lower part of the screen, spread across it, leaning to the right.
          const lane = W * (0.3 + 0.12 * ((i * 3) % 5));
          const fx = lane - cells[i].x;
          const fy = H + 40 - cells[i].y;
          paint(el, fills[i], geo[i], t, fx, fy, i % 2 ? 26 : -30);
          landed += t / n;
        });
        if (bloom.current) bloom.current.style.opacity = (0.15 + landed * 0.85).toFixed(3);

        if (visible && Math.abs(target - P) > 1e-4) raf = requestAnimationFrame(frame);
        else running = false;
      };

      const wake = () => {
        if (running || !visible) return;
        running = true;
        then = performance.now();
        raf = requestAnimationFrame(frame);
      };
      const io = new IntersectionObserver(
        ([e]) => {
          visible = e.isIntersecting;
          wake();
        },
        { rootMargin: "100px" },
      );
      const ro = new ResizeObserver(() => {
        layout();
        wake();
      });
      layout();
      io.observe(sec);
      ro.observe(list);
      addEventListener("scroll", wake, { passive: true });
      wake();
      return () => {
        cancelAnimationFrame(raf);
        io.disconnect();
        ro.disconnect();
        removeEventListener("scroll", wake);
        reset();
      };
    };

    const start = () => {
      cleanup();
      cleanup = mq.matches ? startDeal() : startList();
    };
    start();
    mq.addEventListener("change", start);
    return () => {
      mq.removeEventListener("change", start);
      cleanup();
    };
  }, []);

  const badge = "rounded-full px-2.5 py-1 text-[0.8rem] leading-none font-semibold";

  return (
    <section
      ref={section}
      id="program"
      aria-labelledby="program-title"
      className="relative scroll-mt-20 border-t border-line py-[72px] md:py-[104px] deal:h-[300svh] deal:py-0"
    >
      <div className="relative deal:sticky deal:top-0 deal:flex deal:h-svh deal:items-center deal:justify-center deal:overflow-hidden deal:pt-[70px]">
        <div
          ref={bloom}
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-[-20%] bottom-0 hidden h-[80svh] opacity-[.15] deal:block"
          style={{ background: "radial-gradient(50% 55% at 50% 100%, rgba(255,176,136,.32) 0%, rgba(230,211,168,.16) 38%, rgba(12,13,16,0) 72%)" }}
        />
        <div
          ref={title}
          className="mx-auto w-full max-w-[1200px] px-4 min-[360px]:px-6 sm:px-7 deal:pointer-events-none deal:absolute deal:inset-x-0 deal:top-[calc(50%+35px)] deal:-translate-y-1/2 deal:text-center"
        >
          <h2
            id="program-title"
            className="font-display max-w-[18ch] text-[clamp(2rem,4vw,3.25rem)] leading-[1.06] font-medium tracking-[-0.015em] deal:mx-auto deal:max-w-[20ch] deal:text-[clamp(2.6rem,5vw,4.4rem)]"
          >
            Eight weeks, from a problem to Demo Day.
          </h2>
          <p className="mt-4 max-w-[60ch] text-[1.05rem] leading-relaxed text-mute sm:text-[1.1rem] deal:mx-auto">
            Each week: a live session with the whole cohort, then time with your pod and a mentor on your own project.
          </p>
        </div>

        <ol
          ref={grid}
          className="relative mx-auto mt-10 grid w-full max-w-[1200px] gap-3.5 px-4 min-[360px]:px-6 sm:grid-cols-2 sm:px-7 lg:grid-cols-4 deal:mt-0 deal:w-[min(88vw,1160px)] deal:max-w-none deal:grid-cols-4 deal:gap-4 deal:px-0"
        >
          {WEEKS.map((w, i) => (
            <li
              key={w.title}
              data-flap
              className="flap relative flex flex-col overflow-hidden rounded-[18px] border border-line bg-surface p-5 [container-type:inline-size] deal:h-[min(330px,calc((100svh-70px-6svh-1rem)/2))] deal:opacity-0 deal:will-change-transform"
            >
              <div className="flex items-start">
                <span className={`${badge} text-ink`} style={{ background: TONES[i] }}>
                  Week {i + 1}
                </span>
              </div>
              <h3 className="font-display mt-3 text-[clamp(1.15rem,8cqw,1.45rem)] leading-[1.15] font-medium">{w.title}</h3>
              <dl className="mt-3 grid gap-2.5 text-[clamp(0.8rem,4.8cqw,0.95rem)] leading-[1.42]">
                <div>
                  <dt className="font-medium text-paper">What you do</dt>
                  <dd className="text-soft">{w.task}</dd>
                </div>
                <div>
                  <dt className="font-medium text-paper">Your mentor</dt>
                  <dd className="text-soft">{w.mentor}</dd>
                </div>
              </dl>
              <p className="mt-auto pt-3 text-[clamp(0.8rem,4.8cqw,0.95rem)] leading-snug">
                <span className="text-mute">You finish with: </span>
                <span className="font-medium" style={{ color: TONES[i] }}>
                  {w.output}
                </span>
              </p>
              {/* The card's colour while it travels: a pill with its week on it, which swells and then fades away. */}
              <span data-fill aria-hidden="true" className="pointer-events-none absolute inset-0 p-5 opacity-0" style={{ background: TONES[i] }}>
                <span className="flex items-start">
                  <span data-fill-label className={`${badge} text-ink`}>
                    Week {i + 1}
                  </span>
                </span>
              </span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
