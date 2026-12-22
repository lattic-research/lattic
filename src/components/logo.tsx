import { DOT_R, LOGO_DOTS, MARK_BOX, WORDMARK, WORD_BOX } from "@/lib/logo";
import { cn } from "@/lib/utils";

const box = (b: { x: number; y: number; w: number; h: number }) => `${b.x} ${b.y} ${b.w} ${b.h}`;

/** The hexagonal dot lattice. */
export function LogoMark({ className, title }: { className?: string; title?: string }) {
  return (
    <svg
      viewBox={box(MARK_BOX)}
      className={cn("block h-auto", className)}
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
    >
      {LOGO_DOTS.map(([x, y, o], i) => (
        <circle key={i} cx={x} cy={y} r={DOT_R} fill="#F4F1EC" opacity={o} />
      ))}
    </svg>
  );
}

/** The outlined stencil wordmark. `stroke` is the outline width in screen pixels at any size. */
export function LogoWordmark({ className, stroke = 1.2, title }: { className?: string; stroke?: number; title?: string }) {
  return (
    <svg
      viewBox={box(WORD_BOX)}
      className={cn("block h-auto overflow-visible", className)}
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
    >
      <g fill="none" stroke="#F4F1EC" strokeWidth={stroke} strokeLinejoin="miter">
        {WORDMARK.flatMap((l, i) => l.paths.map((d, j) => <path key={`${i}-${j}`} d={d} vectorEffect="non-scaling-stroke" />))}
      </g>
    </svg>
  );
}
