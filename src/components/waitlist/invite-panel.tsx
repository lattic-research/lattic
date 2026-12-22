"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Copy } from "lucide-react";
import { gsap, prefersReducedMotion } from "@/lib/motion";
import { FRIENDS_FOR_PRIORITY, type StudentStatus } from "@/lib/waitlist";
import { cn } from "@/lib/utils";
import { copyText, send } from "./client";

/** Keeps a student's numbers fresh: asks every 4 seconds, and only while the tab is being looked at. */
export function useStudent(token: string | null, onMissing?: () => void) {
  const [student, setStudent] = useState<StudentStatus | null>(null);
  const [state, setState] = useState<"loading" | "ready" | "missing" | "offline">("loading");
  const missing = useRef(onMissing);
  useEffect(() => {
    missing.current = onMissing;
  });

  useEffect(() => {
    if (!token) return;
    let stop = false;
    let timer = 0;
    const load = async () => {
      window.clearTimeout(timer);
      const r = document.visibilityState === "visible" ? await send(`/api/waitlist/${token}`) : null;
      if (stop) return;
      if (r?.student) {
        setStudent(r.student);
        setState("ready");
      } else if (r?.missing) {
        setState("missing");
        missing.current?.();
        return;
      } else if (r) setState((s) => (s === "loading" ? "offline" : s));
      timer = window.setTimeout(load, 4000);
    };
    void load();
    const seen = () => document.visibilityState === "visible" && void load();
    document.addEventListener("visibilitychange", seen);
    window.addEventListener("lattic:refresh", seen);
    return () => {
      stop = true;
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", seen);
      window.removeEventListener("lattic:refresh", seen);
    };
  }, [token]);

  return { student, state };
}

const NODES = [
  { x: 60, y: 24 },
  { x: 160, y: 60 },
  { x: 60, y: 96 },
];
const YOU = { x: 100, y: 60 };

/** You in the middle, a friend at each point. Each friend who joins lights up their dot and the line to you. */
function FriendLattice({ friends }: { friends: number }) {
  const svg = useRef<SVGSVGElement>(null);
  const before = useRef(friends);
  const full = friends >= FRIENDS_FOR_PRIORITY;

  useEffect(() => {
    const from = before.current;
    before.current = friends;
    if (friends <= from || prefersReducedMotion()) return;
    const fresh = [...svg.current!.querySelectorAll("[data-node]")].slice(from, friends);
    const tween = gsap.from(fresh, { scale: 0, transformOrigin: "50% 50%", duration: 0.9, ease: "elastic.out(1, 0.45)", stagger: 0.12 });
    return () => void tween.progress(1).kill();
  }, [friends]);

  return (
    <svg ref={svg} viewBox="0 0 200 120" className="h-auto w-[170px] shrink-0 overflow-visible" role="img" aria-label={`${friends} of ${FRIENDS_FOR_PRIORITY} friends joined`}>
      {NODES.map((n, i) => (
        <line key={i} x1={YOU.x} y1={YOU.y} x2={n.x} y2={n.y} stroke={i < friends ? (full ? "#7FE0BE" : "#FFB088") : "#3b404b"} strokeWidth="2" strokeDasharray={i < friends ? undefined : "3 6"} strokeLinecap="round" className="transition-[stroke] duration-500" />
      ))}
      <circle cx={YOU.x} cy={YOU.y} r="17" fill="#B9A8FF" />
      <text x={YOU.x} y={YOU.y + 4} textAnchor="middle" fontSize="11" fontWeight="600" fill="#0c0d10">You</text>
      {NODES.map((n, i) => (
        <g key={i}>
          <circle cx={n.x} cy={n.y} r="11" fill="#15171c" stroke="#3b404b" strokeWidth="2" />
          {i < friends && <circle data-node cx={n.x} cy={n.y} r="12" fill={full ? "#7FE0BE" : "#FFB088"} className="transition-[fill] duration-500" />}
        </g>
      ))}
    </svg>
  );
}

function WhatsAppIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-[19px] shrink-0" fill="currentColor" aria-hidden="true">
      <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2c-1.5 0-3-.4-4.3-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.9c-.2-.5-.4-.4-.6-.4h-.5c-.2 0-.4 0-.7.3-.2.3-.9.9-.9 2.2s.9 2.5 1.1 2.7c.1.2 1.8 2.8 4.5 3.9 1.6.7 2.3.8 3.1.6.5 0 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.2-.3-.2-.5-.3Z" />
    </svg>
  );
}

export function InvitePanel({ student, className }: { student: StudentStatus; className?: string }) {
  const [copied, setCopied] = useState<"idle" | "done" | "manual">("idle");
  const link = `${window.location.origin}/r/${student.code}`;
  const message = `I just joined Lattic's waitlist. You do your own research project with a mentor, and the first batch is free. Join with my link: ${link}`;
  const full = student.friends >= FRIENDS_FOR_PRIORITY;

  const copy = async () => {
    setCopied((await copyText(link)) ? "done" : "manual");
    window.setTimeout(() => setCopied((c) => (c === "done" ? "idle" : c)), 2200);
  };

  return (
    <div className={cn("rounded-[18px] border p-5 transition-colors duration-500 md:p-6", full ? "border-mint/40 bg-mint/[0.06]" : "border-line bg-ink/60", className)}>
      <div className="flex flex-col items-center gap-5 text-center sm:flex-row sm:text-left">
        <FriendLattice friends={student.friends} />
        <div>
          <h3 className="font-display text-[1.45rem] leading-[1.15] font-medium">
            {full ? "Priority access unlocked." : `Invite ${FRIENDS_FOR_PRIORITY} friends, get priority access.`}
          </h3>
          <p className="mt-2 text-[0.98rem] text-soft">
            You&apos;ll be able to apply before the rest of the waitlist.
          </p>
          <p aria-live="polite" className={cn("mt-2 font-semibold tabular-nums", full ? "text-mint" : "text-apricot")}>
            {full ? `${student.friends} friends joined` : `${student.friends} of ${FRIENDS_FOR_PRIORITY} joined`}
          </p>
        </div>
      </div>

      <div className="mt-5 grid gap-2.5 sm:grid-cols-[1.3fr_1fr]">
        <a
          href={`https://wa.me/?text=${encodeURIComponent(message)}`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-2.5 rounded-xl bg-apricot px-3 py-3.5 font-semibold whitespace-nowrap text-ink transition-colors hover:bg-[#ffc3a3]"
        >
          <WhatsAppIcon />
          Invite on WhatsApp
        </a>
        <button type="button" onClick={copy} className="inline-flex items-center justify-center gap-2.5 rounded-xl border border-line px-3 py-3.5 font-semibold whitespace-nowrap text-paper transition-colors hover:border-mute">
          {copied === "done" ? <Check size={18} className="text-mint" aria-hidden="true" /> : <Copy size={17} aria-hidden="true" />}
          <span aria-live="polite">{copied === "done" ? "Copied" : "Copy my link"}</span>
        </button>
      </div>
      <p className="mt-3.5 text-center text-[0.9rem] text-mute sm:text-left">
        {copied === "manual" ? "Press and hold to copy: " : ""}
        <span className="break-words text-soft select-all">{link.replace(/^https?:\/\//, "")}</span>
        <br />
        Or share your code: <span className="font-semibold tracking-wide text-soft select-all">{student.code}</span>
      </p>
    </div>
  );
}
