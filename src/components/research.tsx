"use client";

import Link from "next/link";
import { useRef, useState, useSyncExternalStore } from "react";
import { control } from "@/components/form-fields";
import { MYTHS } from "@/lib/content";
import { cn } from "@/lib/utils";
import { DRAFT_KEY, finishedStudent, store, watchStudent } from "./waitlist/client";

/** Guess first, then see. One statement at a time would hide the rest, so all of them stay on the page. */
export function MythCheck() {
  const [guess, setGuess] = useState<Record<number, boolean>>({});
  const answered = Object.keys(guess).length;
  const right = MYTHS.filter((m, i) => guess[i] === m.truth).length;
  return (
    <div>
      <ul className="mt-10 grid items-start gap-4 md:grid-cols-2">
        {MYTHS.map((m, i) => <Statement key={m.text} n={i} m={m} guess={guess[i]} onGuess={(v) => setGuess((g) => ({ ...g, [i]: v }))} />)}
      </ul>
      <p aria-live="polite" className="mt-6 min-h-[1.6em] text-soft">
        {answered === MYTHS.length ? <><strong className="font-semibold text-paper">{right} out of {MYTHS.length}.</strong> {right === MYTHS.length ? "You already think like a researcher." : "Being wrong and finding out is how research works."}</> : answered > 0 ? `${answered} of ${MYTHS.length} answered` : ""}
      </p>
    </div>
  );
}

function Statement({ n, m, guess, onGuess }: { n: number; m: (typeof MYTHS)[number]; guess?: boolean; onGuess: (v: boolean) => void }) {
  const result = useRef<HTMLParagraphElement>(null);
  const open = guess !== undefined;
  const pick = (v: boolean) => {
    onGuess(v);
    requestAnimationFrame(() => result.current?.focus({ preventScroll: true })); // the buttons are gone, so focus moves to the answer
  };
  return (
    <li className={cn("rounded-[20px] border bg-surface p-6 transition-colors", !open ? "border-line" : m.truth ? "border-mint/45" : "border-apricot/45")}>
      <h3 id={`myth-${n}`} className="font-display text-[1.4rem] leading-snug font-medium">&ldquo;{m.text}&rdquo;</h3>
      {open ? (
        <>
          <p ref={result} tabIndex={-1} className="mt-4 outline-none">
            <span className={cn("font-semibold", m.truth ? "text-mint" : "text-apricot")}>{m.truth ? "True." : "Myth."}</span>{" "}
            <span className="text-mute">{guess === m.truth ? "You got it." : "Lots of people think that."}</span>
          </p>
          <p className="mt-2 text-soft">{m.why}</p>
        </>
      ) : (
        <div role="group" aria-labelledby={`myth-${n}`} className="mt-5 flex gap-2.5">
          {([["Myth", false], ["True", true]] as const).map(([label, v]) => (
            <button key={label} type="button" onClick={() => pick(v)} className="min-w-[88px] rounded-xl border border-line px-5 py-3 leading-none font-semibold text-paper transition-colors hover:border-apricot hover:text-apricot">{label}</button>
          ))}
        </div>
      )}
    </li>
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
    <div className="mt-10 rounded-[20px] border border-line bg-surface p-5 md:p-7">
      <div className="grid gap-4 sm:grid-cols-3">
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
