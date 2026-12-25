import type { Bar } from "@/lib/content";
import { toneColor } from "./primitives";

/**
 * Horizontal bar chart. Values are percentages (0 to 100) unless `max` is given.
 * One colour rule on every chart: apricot = the answers Lattic is built around, grey = everything else.
 * `still` skips the grow-in animation, for charts inside something that starts closed.
 */
export function BarChart({ title, note, bars, max = 100, still = false }: { title: string; note?: string; bars: Bar[]; max?: number; still?: boolean }) {
  return (
    <figure data-bars={still ? undefined : ""} className="m-0 rounded-[20px] border border-line bg-surface p-6 md:p-8">
      <figcaption className="font-semibold text-paper">{title}</figcaption>
      {note && <p className="mt-1 text-[0.88rem] text-mute">{note}</p>}
      <ul className="mt-6 grid gap-4">
        {bars.map((b) => {
          const shown = b.display ?? `${Math.round(b.value)}%`;
          return (
            <li key={b.label}>
              <div className="flex items-baseline justify-between gap-4 text-[0.95rem]">
                <span className="text-soft">{b.label}</span>
                <span className="font-semibold text-paper tabular-nums">{shown}</span>
              </div>
              <div className="mt-2 h-2.5 rounded-full bg-surface-2" aria-hidden="true">
                <div
                  data-bar
                  className="h-full rounded-full"
                  style={{ width: `${(b.value / max) * 100}%`, background: b.tone === "apricot" ? toneColor.apricot : toneColor.stone }}
                />
              </div>
            </li>
          );
        })}
      </ul>
    </figure>
  );
}
