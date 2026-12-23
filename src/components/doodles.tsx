/**
 * Small animated SVG illustrations. Pure SVG + CSS keyframes (see globals.css, `.dd-*` classes), so they cost almost
 * nothing and stop under prefers-reduced-motion. Colours: apricot = student, sand = mentor, mint = progress.
 */
import type { ReactNode } from "react";
import type { FaqArtKind } from "@/lib/content";
import { cn } from "@/lib/utils";

const A = "#FFB088";
const L = "#E6D3A8";
const M = "#93CDB6";
const P = "#F4F1EC";

/** Round computed coordinates so server and browser render identical numbers (no hydration mismatch). */
const r2 = (n: number) => Math.round(n * 100) / 100;

type Props = { className?: string };

/** A hand-drawn question mark that keeps scribbling itself, with little thought dots. */
export function QuestionScribble({ className }: Props) {
  return (
    <svg viewBox="0 0 120 120" className={cn("overflow-visible", className)} aria-hidden="true">
      <path
        className="dd-draw"
        pathLength={1}
        d="M38 42c0-16 12-26 26-26s25 10 25 24c0 14-12 19-19 25-5 4-6 8-6 15"
        fill="none"
        stroke={A}
        strokeWidth="6"
        strokeLinecap="round"
      />
      <circle className="dd-pop" cx="64" cy="98" r="5" fill={A} />
      <circle className="dd-float" cx="100" cy="28" r="4" fill={L} />
      <circle className="dd-float [animation-delay:.6s]" cx="110" cy="12" r="2.5" fill={L} />
    </svg>
  );
}

/** A desk-top laptop with a blinking cursor and a growing chart: research without a lab. */
export function DeskIcon({ className }: Props) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <rect x="10" y="14" width="44" height="28" rx="4" fill="none" stroke={P} strokeOpacity=".5" strokeWidth="2" />
      <path d="M4 48h56" stroke={P} strokeOpacity=".5" strokeWidth="2" strokeLinecap="round" />
      <rect className="dd-grow" x="18" y="26" width="5" height="10" rx="1.5" fill={M} style={{ transformOrigin: "20px 36px" }} />
      <rect className="dd-grow [animation-delay:.3s]" x="27" y="22" width="5" height="14" rx="1.5" fill={M} style={{ transformOrigin: "29px 36px" }} />
      <rect className="dd-grow [animation-delay:.6s]" x="36" y="18" width="5" height="18" rx="1.5" fill={M} style={{ transformOrigin: "38px 36px" }} />
      <rect className="dd-blink" x="45" y="30" width="2" height="6" fill={P} />
    </svg>
  );
}

/** An envelope that sends, and a reply that comes back. */
export function ReplyIcon({ className }: Props) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <g className="dd-send">
        <rect x="8" y="18" width="34" height="24" rx="3" fill="none" stroke={A} strokeWidth="2" />
        <path d="M8 20l17 12 17-12" fill="none" stroke={A} strokeWidth="2" strokeLinejoin="round" />
      </g>
      <g className="dd-reply">
        <circle cx="48" cy="44" r="10" fill={L} />
        <path d="M43.5 44l3 3 6-6" fill="none" stroke="#0c0d10" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
      </g>
    </svg>
  );
}

/** A clock with a sweeping hand. */
export function ClockIcon({ className }: Props) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <circle cx="32" cy="32" r="22" fill="none" stroke={P} strokeOpacity=".5" strokeWidth="2" />
      <path
        className="dd-sweep"
        pathLength={1}
        d="M32 10 A22 22 0 1 1 13 43"
        fill="none"
        stroke={A}
        strokeWidth="4"
        strokeLinecap="round"
      />
      <g className="dd-spin-slow" style={{ transformOrigin: "32px 32px" }}>
        <path d="M32 32V16" stroke={P} strokeWidth="2.5" strokeLinecap="round" />
      </g>
      <circle cx="32" cy="32" r="3" fill={P} />
    </svg>
  );
}

/** A page writing itself line by line, then a mentor's tick lands on it. */
export function PageWriting({ className }: Props) {
  return (
    <svg viewBox="0 0 140 170" className={className} aria-hidden="true">
      <rect x="14" y="10" width="112" height="150" rx="10" fill="#15171c" stroke="#2a2e37" strokeWidth="2" />
      {[34, 52, 70, 88, 106].map((y, i) => (
        <path
          key={y}
          className="dd-write"
          pathLength={1}
          style={{ animationDelay: `${i * 0.35}s` }}
          d={`M30 ${y}H${i === 4 ? 78 : 110}`}
          stroke={i === 0 ? A : P}
          strokeOpacity={i === 0 ? 1 : 0.35}
          strokeWidth={i === 0 ? 5 : 4}
          strokeLinecap="round"
        />
      ))}
      <g className="dd-stamp" style={{ transformOrigin: "104px 134px" }}>
        <circle cx="104" cy="134" r="15" fill={L} />
        <path d="M97 134l5 5 9-10" fill="none" stroke="#0c0d10" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      </g>
    </svg>
  );
}


/** Dots orbiting a centre, slowly. */
export function Orbit({ className }: Props) {
  return (
    <svg viewBox="0 0 200 200" className={className} aria-hidden="true">
      <circle cx="100" cy="100" r="80" fill="none" stroke="#2a2e37" strokeDasharray="2 8" />
      <circle cx="100" cy="100" r="50" fill="none" stroke="#2a2e37" strokeDasharray="2 8" />
      <g className="dd-spin" style={{ transformOrigin: "100px 100px" }}>
        <circle cx="180" cy="100" r="6" fill={A} />
        <circle cx="20" cy="100" r="4" fill={M} />
      </g>
      <g className="dd-spin-rev" style={{ transformOrigin: "100px 100px" }}>
        <circle cx="100" cy="50" r="5" fill={L} />
      </g>
      <circle cx="100" cy="100" r="9" fill={P} />
    </svg>
  );
}

/** A dashed ring that slowly turns (wraps a portrait or monogram). */
export function DashedRing({ className }: Props) {
  return (
    <svg viewBox="0 0 200 200" className={cn("dd-spin", className)} aria-hidden="true">
      <circle cx="100" cy="100" r="96" fill="none" stroke={A} strokeOpacity=".55" strokeWidth="1.5" strokeDasharray="3 10" strokeLinecap="round" />
      <circle cx="100" cy="4" r="4" fill={L} />
    </svg>
  );
}

/* ---------------- FAQ artwork: one animated scene per question, drawn to fill any box ---------------- */

export function FaqArt({ kind, className }: { kind: FaqArtKind; className?: string }) {
  return (
    <div className={cn("relative overflow-hidden bg-[radial-gradient(circle_at_30%_20%,#272320,#15171c_70%)]", className)}>
      <svg viewBox="0 0 200 200" preserveAspectRatio="xMidYMid meet" className="absolute inset-0 h-full w-full" aria-hidden="true">
        {ART[kind]}
      </svg>
    </div>
  );
}

const ART: Record<FaqArtKind, ReactNode> = {
  // A grid of students; one lights up with a question.
  who: (
    <g>
      {Array.from({ length: 16 }, (_, i) => {
        const x = 55 + (i % 4) * 30;
        const y = 55 + Math.floor(i / 4) * 30;
        const lit = i === 9;
        return <circle key={i} cx={x} cy={y} r={lit ? 9 : 6} fill={lit ? A : P} opacity={lit ? 1 : 0.25} className={lit ? "dd-pulse" : undefined} style={lit ? { transformOrigin: `${x}px ${y}px` } : undefined} />;
      })}
      <text x="85" y="119.5" textAnchor="middle" fontSize="12" fontWeight="700" fill="#0c0d10" className="dd-pulse" style={{ transformOrigin: "85px 115px" }}>?</text>
    </g>
  ),
  // A flask fades out, a laptop with a rising chart takes its place.
  lab: (
    <g>
      <g className="dd-fade-out">
        <path d="M84 50h32M90 50v34l-22 46a8 8 0 007 12h50a8 8 0 007-12l-22-46V50" fill="none" stroke={P} strokeOpacity=".5" strokeWidth="4" strokeLinejoin="round" />
        <path d="M60 60l80 80" stroke={A} strokeWidth="5" strokeLinecap="round" />
      </g>
      <g className="dd-fade-in">
        <rect x="52" y="62" width="96" height="62" rx="6" fill="none" stroke={P} strokeOpacity=".6" strokeWidth="4" />
        <path d="M40 136h120" stroke={P} strokeOpacity=".6" strokeWidth="4" strokeLinecap="round" />
        <path className="dd-draw" pathLength={1} d="M64 110l20-14 16 8 30-26" fill="none" stroke={M} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
      </g>
    </g>
  ),
  // Eight steps, climbing. The last one is Demo Day.
  week: (
    <g>
      {Array.from({ length: 8 }, (_, i) => (
        <rect key={i} x={38 + i * 16} y={138 - i * 9} width="11" height={14 + i * 9} rx="3" fill={i === 7 ? A : P} opacity={i === 7 ? 1 : 0.2 + i * 0.07} />
      ))}
      <circle cx="155.5" cy="58" r="6" fill={M} className="dd-float" />
    </g>
  ),
  // Rows of seats; a few are taken.
  seats: (
    <g>
      {Array.from({ length: 12 }, (_, i) => {
        const x = 50 + (i % 4) * 28;
        const y = 58 + Math.floor(i / 4) * 32;
        const taken = [1, 6, 8].includes(i);
        return <path key={i} d={`M${x} ${y}v10a6 6 0 006 6h4a6 6 0 006-6v-10`} fill="none" stroke={taken ? A : P} strokeOpacity={taken ? 1 : 0.35} strokeWidth="5" strokeLinecap="round" />;
      })}
    </g>
  ),
  // A calendar with one day ringed.
  when: (
    <g>
      <rect x="50" y="56" width="100" height="92" rx="10" fill="none" stroke={P} strokeOpacity=".45" strokeWidth="5" />
      <path d="M50 82h100M76 46v18M124 46v18" stroke={P} strokeOpacity=".45" strokeWidth="5" strokeLinecap="round" />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <circle key={i} cx={74 + (i % 3) * 26} cy={102 + Math.floor(i / 3) * 24} r="4.5" fill={P} opacity=".35" />
      ))}
      <circle className="dd-pulse" cx="126" cy="126" r="11" fill={A} style={{ transformOrigin: "126px 126px" }} />
    </g>
  ),
  // A finished page with a chart on it.
  finish: (
    <g>
      <rect x="62" y="42" width="76" height="116" rx="8" fill="none" stroke={P} strokeOpacity=".5" strokeWidth="5" />
      <path d="M76 62h48M76 76h34" stroke={A} strokeWidth="5" strokeLinecap="round" />
      <path d="M80 140v-16M96 140v-32M112 140v-24" stroke={M} strokeWidth="9" strokeLinecap="round" />
    </g>
  ),
  // A clock hand sweeping round.
  time: (
    <g>
      <circle cx="100" cy="100" r="58" fill="none" stroke={P} strokeOpacity=".25" strokeWidth="6" />
      <path className="dd-sweep" pathLength={1} d="M100 42 A58 58 0 1 1 49.8 129" fill="none" stroke={A} strokeWidth="10" strokeLinecap="round" />
      <g className="dd-spin-slow" style={{ transformOrigin: "100px 100px" }}>
        <path d="M100 100V58" stroke={P} strokeWidth="5" strokeLinecap="round" />
      </g>
      <circle cx="100" cy="100" r="7" fill={P} />
    </g>
  ),
  // One mentor, six students, links pulsing out.
  mentors: (
    <g>
      {Array.from({ length: 6 }, (_, i) => {
        const a = (Math.PI / 3) * i - Math.PI / 2;
        const x = r2(100 + Math.cos(a) * 58);
        const y = r2(100 + Math.sin(a) * 58);
        return (
          <g key={i}>
            <line x1="100" y1="100" x2={x} y2={y} stroke={L} strokeOpacity=".55" strokeWidth="3" className="dd-dash" />
            <circle cx={x} cy={y} r="11" fill={A} className="dd-pulse" style={{ transformOrigin: `${x}px ${y}px`, animationDelay: `${i * 0.25}s` }} />
          </g>
        );
      })}
      <circle cx="100" cy="100" r="18" fill={L} />
    </g>
  ),
  // A coin flipping to ₹0.
  free: (
    <g className="dd-flip" style={{ transformOrigin: "100px 100px" }}>
      <circle cx="100" cy="100" r="52" fill={A} />
      <circle cx="100" cy="100" r="42" fill="none" stroke="#0c0d10" strokeOpacity=".25" strokeWidth="3" />
      <text x="100" y="116" textAnchor="middle" fontSize="44" fontWeight="700" fill="#0c0d10">₹0</text>
    </g>
  ),
  // A small lattice, spinning on its own: independent and student-run.
  independent: (
    <g className="dd-spin" style={{ transformOrigin: "100px 100px" }}>
      {Array.from({ length: 19 }, (_, i) => {
        const ring = i === 0 ? 0 : i < 7 ? 1 : 2;
        const idx = i === 0 ? 0 : i < 7 ? i - 1 : i - 7;
        const n = ring === 1 ? 6 : 12;
        const r = ring * 34;
        const a = (Math.PI * 2 * idx) / (n || 1);
        return <circle key={i} cx={r2(100 + Math.cos(a) * r)} cy={r2(100 + Math.sin(a) * r)} r={ring === 0 ? 10 : 6} fill={ring === 0 ? A : P} opacity={ring === 2 ? 0.45 : 0.85} />;
      })}
    </g>
  ),
  // A shield with a tick: parent consent.
  parents: (
    <g>
      <path d="M100 40l48 18v36c0 30-20 52-48 64-28-12-48-34-48-64V58z" fill="none" stroke={M} strokeWidth="6" strokeLinejoin="round" />
      <path className="dd-draw" pathLength={1} d="M78 100l15 15 30-32" fill="none" stroke={A} strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  ),
};
