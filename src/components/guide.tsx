"use client";

import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import { Check, Copy } from "lucide-react";
import { control } from "@/components/form-fields";
import { cn } from "@/lib/utils";
import { copyText, DRAFT_KEY, finishedStudent, store, watchStudent } from "./waitlist/client";

const TICKS_KEY = "lattic-guide";
const CHANGED = "lattic:guide";
const watchTicks = (cb: () => void) => {
  window.addEventListener(CHANGED, cb);
  return () => window.removeEventListener(CHANGED, cb);
};
const readTicks = () => store.get("local", TICKS_KEY) ?? "";

export const STEP_COUNT = 6;

function useTicks() {
  const raw = useSyncExternalStore(watchTicks, readTicks, () => "");
  const done = new Set(raw.split(",").filter(Boolean));
  const toggle = (n: number) => {
    const next = new Set(done);
    if (!next.delete(String(n))) next.add(String(n));
    store.set("local", TICKS_KEY, [...next].sort().join(",") || null);
    window.dispatchEvent(new Event(CHANGED));
  };
  return { done, toggle };
}

/** The list of steps beside the guide. Ticks are remembered on this device only. */
export function GuideProgress({ titles }: { titles: string[] }) {
  const { done } = useTicks();
  return (
    <nav aria-label="Steps in this guide">
      <p className="text-[0.95rem] text-mute" aria-live="polite">{done.size === 0 ? "Tick each step as you go." : done.size === STEP_COUNT ? "All six done. That's a real start." : `${done.size} of ${STEP_COUNT} done`}</p>
      <ol className="mt-4 grid gap-1">
        {titles.map((t, i) => {
          const on = done.has(String(i + 1));
          return (
            <li key={t}>
              <a href={`#step-${i + 1}`} className="flex items-center gap-3 rounded-lg py-2 text-soft transition-colors hover:text-paper">
                <span className={cn("grid size-7 shrink-0 place-items-center rounded-full text-[0.82rem] font-semibold transition-colors", on ? "bg-mint text-ink" : "bg-surface-2 text-apricot")}>
                  {on ? <Check size={15} strokeWidth={3} aria-label="Done" /> : i + 1}
                </span>
                {t}
              </a>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

export function StepTick({ n, label }: { n: number; label: string }) {
  const { done, toggle } = useTicks();
  const on = done.has(String(n));
  return (
    <label className={cn("mt-6 flex w-fit cursor-pointer items-center gap-3 rounded-xl border px-4 py-3 text-[0.98rem] font-medium transition-colors", on ? "border-mint/50 bg-mint/[0.08] text-mint" : "border-line text-paper hover:border-mute")}>
      <input type="checkbox" checked={on} onChange={() => toggle(n)} className="size-[18px] accent-mint" />
      {label}
    </label>
  );
}

export function CopyBox({ text, label }: { text: string; label: string }) {
  const [state, setState] = useState<"idle" | "done" | "manual">("idle");
  return (
    <div className="mt-5 overflow-hidden rounded-[16px] border border-line bg-surface">
      <pre className="p-5 font-sans text-[0.98rem] leading-relaxed break-words whitespace-pre-wrap text-soft select-text">{text}</pre>
      <div className="flex items-center gap-4 border-t border-line px-5 py-3">
        <button
          type="button"
          onClick={async () => {
            setState((await copyText(text)) ? "done" : "manual");
            window.setTimeout(() => setState((s) => (s === "done" ? "idle" : s)), 2200);
          }}
          className="inline-flex items-center gap-2 py-1 font-semibold text-apricot"
        >
          {state === "done" ? <Check size={17} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}
          <span aria-live="polite">{state === "done" ? "Copied" : state === "manual" ? "Select the text above to copy it" : label}</span>
        </button>
      </div>
    </div>
  );
}

/** Three blanks that make a testable question. */
export function QuestionBuilder() {
  const [a, setA] = useState("");
  const [b, setB] = useState("");
  const [who, setWho] = useState("");
  const [saved, setSaved] = useState(false);
  const joined = useSyncExternalStore(watchStudent, finishedStudent, () => "");
  const ready = Boolean(a.trim() && b.trim() && who.trim());
  const clean = (v: string) => v.trim().replace(/[?.]+$/, "");
  const question = `Does ${clean(a) || "one thing"} change ${clean(b) || "another thing"} for ${clean(who) || "a group you can reach"}?`;

  const keep = () => {
    let draft: Record<string, unknown> = {};
    try {
      draft = JSON.parse(store.get("session", DRAFT_KEY) ?? "{}") as Record<string, unknown>;
    } catch {}
    store.set("session", DRAFT_KEY, JSON.stringify({ ...draft, question: question.slice(0, 300) }));
    setSaved(true);
  };

  const box = (id: string, label: string, placeholder: string, value: string, set: (v: string) => void) => (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-[0.92rem] font-medium text-soft">{label}</label>
      <input id={id} maxLength={80} autoComplete="off" placeholder={placeholder} value={value} onChange={(e) => { set(e.target.value); setSaved(false); }} className={control} />
    </div>
  );
  return (
    <div className="mt-6 rounded-[20px] border border-line bg-surface p-5 md:p-7">
      <p className="font-semibold text-paper">Try it with yours</p>
      <div className="mt-4 grid gap-4 sm:grid-cols-3">
        {box("qa", "The thing that changes", "using a phone in bed", a, setA)}
        {box("qb", "What it might affect", "hours of sleep", b, setB)}
        {box("qc", "Who or where", "Grade 10 students", who, setWho)}
      </div>
      <p aria-live="polite" className={cn("font-display mt-6 text-[clamp(1.3rem,2.6vw,1.75rem)] leading-snug break-words transition-colors", ready ? "text-paper" : "text-mute")}>{question}</p>
      {ready && !joined && (
        <p className="mt-4 text-[0.98rem] text-soft">
          {saved ? (
            <>Saved. <Link href="/waitlist" className="text-apricot underline decoration-apricot/40 underline-offset-4">Join the waitlist</Link> and it&apos;ll be filled in for you.</>
          ) : (
            <button type="button" onClick={keep} className="text-left text-apricot underline decoration-apricot/40 underline-offset-4 hover:decoration-apricot">Keep this for my waitlist form</button>
          )}
        </p>
      )}
    </div>
  );
}
