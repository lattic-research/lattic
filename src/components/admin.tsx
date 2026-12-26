"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Download, RefreshCw, Search, X } from "lucide-react";
import { GRADES, gradeLabel, HEARD_FROM, TOPICS } from "@/lib/waitlist";
import { TEAM_LINKS } from "@/lib/team-links";
import { control, Select } from "@/components/form-fields";
import { cn } from "@/lib/utils";

type Dict = Record<string, unknown>;
type Api = { ok: boolean; error?: string; signedOut?: boolean } & Dict;
type Count = { label: string; n: number };

async function api(url: string, method = "GET", body?: unknown): Promise<Api> {
  try {
    const r = await fetch(url, { method, cache: "no-store", headers: body ? { "Content-Type": "application/json" } : undefined, body: body ? JSON.stringify(body) : undefined });
    return (await r.json()) as Api;
  } catch {
    return { ok: false, error: "No connection. Try again." };
  }
}

const when = (v: unknown) => (v ? new Date(String(v)).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" }) : "");
const title = (c: string) => NAMES[c] ?? c.replace(/_/g, " ").replace(/^./, (x) => x.toUpperCase());
/** Any saved value as plain words. Grouped details become "City: from Pune to Delhi" instead of code. */
const say = (v: unknown): string => {
  if (v === null || v === undefined || v === "") return "—";
  if (Array.isArray(v)) return v.map(say).join(", ") || "—";
  if (typeof v !== "object") return String(v);
  const o = v as Dict;
  if ("from" in o && "to" in o) return `from ${say(o.from)} to ${say(o.to)}`;
  return Object.entries(o).filter(([, x]) => x !== null && x !== "").map(([k, x]) => `${title(k)}: ${say(x)}`).join("; ") || "—";
};
/** Column names that need more than a capital letter. */
const NAMES: Record<string, string> = {
  at: "When", created_at: "Date", updated_at: "Last change", to_email: "Sent to", provider_id: "Resend ID", student_id: "Student ID", mentor_id: "Mentor ID", id: "ID", who: "Who they are", profile_url: "Profile link", why: "Why they want to mentor",
  hours: "Hours a week", email_status: "Email", bounced_at: "Bounced", counts: "Counts for priority", joined_out_of_opened: "Joined out of opened", last_joined_at: "Last joined", last_friend_joined_at: "Last friend joined", link: "Link", referrer: "Came from", utm_source: "Campaign source", utm_medium: "Campaign type", utm_campaign: "Campaign",
};
const btn = "inline-flex items-center justify-center gap-2 rounded-[10px] border border-line px-3.5 py-2.5 text-[0.92rem] leading-none font-medium text-paper transition-colors hover:border-mute aria-disabled:opacity-50";
const card = "rounded-[16px] border border-line bg-surface p-5";

export function Admin() {
  const [signedIn, setSignedIn] = useState<boolean | null>(null);
  useEffect(() => {
    void api("/api/admin/overview").then((r) => setSignedIn(r.ok));
  }, []);
  if (signedIn === null) return <p role="status" className="py-24 text-center text-mute">Loading…</p>;
  return signedIn ? <Dashboard onSignedOut={() => setSignedIn(false)} /> : <SignIn onDone={() => setSignedIn(true)} />;
}

function SignIn({ onDone }: { onDone: () => void }) {
  const [step, setStep] = useState<"email" | "code">("email");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    const r = step === "email" ? await api("/api/admin/login", "POST", { email }) : await api("/api/admin/verify", "POST", { code });
    setBusy(false);
    if (!r.ok) return setError(r.error ?? "Something went wrong.");
    setError("");
    if (step === "email") setStep("code");
    else onDone();
  };
  return (
    <form onSubmit={submit} className={cn(card, "mx-auto my-16 max-w-[420px] p-7")}>
      <h1 className="font-display text-[1.9rem] leading-tight font-medium">Lattic admin</h1>
      <p className="mt-2 mb-6 text-mute">{step === "email" ? "Enter the admin email to get a 6-digit code." : "If that's the admin address, a code is on its way. It works for 10 minutes."}</p>
      {step === "email" ? (
        <>
          <label htmlFor="admin-email" className="mb-1.5 block text-[0.92rem] font-medium text-soft">Email</label>
          <input id="admin-email" type="email" autoComplete="email" autoFocus required value={email} onChange={(e) => setEmail(e.target.value)} className={control} />
        </>
      ) : (
        <>
          <label htmlFor="admin-code" className="mb-1.5 block text-[0.92rem] font-medium text-soft">6-digit code</label>
          <input id="admin-code" key="code" inputMode="numeric" autoComplete="one-time-code" autoFocus maxLength={6} value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))} className={cn(control, "text-center text-[1.5rem] tracking-[0.3em] tabular-nums")} />
        </>
      )}
      {error && <p role="alert" className="mt-3 text-[0.92rem] text-[#ff9f9f]">{error}</p>}
      <button type="submit" aria-disabled={busy} className="mt-5 w-full rounded-xl bg-apricot px-6 py-3.5 font-semibold text-ink aria-disabled:opacity-60">{busy ? "One moment…" : step === "email" ? "Send code" : "Open admin"}</button>
      {step === "code" && <button type="button" className="mt-4 w-full text-[0.92rem] text-mute hover:text-paper" onClick={() => { setStep("email"); setCode(""); setError(""); }}>Use another email, or get a new code</button>}
    </form>
  );
}

/** The side menu. Each section holds one kind of information. */
const MENU = [
  ["Start", [["overview", "Overview"]]],
  ["Website", [["visitors", "Visitors"], ["team-links", "Team links"]]],
  ["Students", [["students", "All students"], ["topics", "Topics"], ["student-numbers", "Student numbers"], ["invites", "Friend invites"], ["questions", "Their questions"]]],
  ["Mentors", [["mentors", "Mentor applications"], ["mentor-numbers", "Mentor numbers"]]],
  ["Messages", [["messages", "Contact messages"]]],
  ["Records", [["student-emails", "Student emails"], ["mentor-emails", "Mentor emails"], ["activity", "Admin activity"], ["downloads", "Downloads"]]],
] as const;
type Section = (typeof MENU)[number][1][number][0];
const SECTIONS = MENU.flatMap(([, items]) => items.map((i) => i[0] as Section));
const ABOUT: Record<Section, string> = {
  overview: "The most important numbers, and anything that needs you.",
  visitors: "How many visits the website gets and where they come from. Only totals are kept, never who visited.",
  "team-links": "Each team member's link: how often it was opened and how many students joined from it.",
  students: "Everyone on the waitlist. Tap a student to see everything about them, edit or remove them.",
  topics: "How many students chose each topic. A student who picked 3 topics is counted 3 times, once in each.",
  "student-numbers": "Grades, topics, cities, schools and how students heard about Lattic.",
  invites: "Who invited whom. A student gets priority access when 3 friends count.",
  questions: "The research questions students told us they're curious about.",
  mentors: "Everyone who applied to mentor, with their full answers.",
  "mentor-numbers": "Mentors by stage, field, institution and hours.",
  messages: "Everything sent through the contact page.",
  "student-emails": "Every email about students, contact messages and admin codes, and whether it arrived.",
  "mentor-emails": "Every email sent to mentors, and whether it arrived.",
  activity: "What was done on this admin page, and when.",
  downloads: "Take any list with you as a file for Excel or Google Sheets.",
};
const isSection = (v: string): v is Section => (SECTIONS as string[]).includes(v);

function Dashboard({ onSignedOut }: { onSignedOut: () => void }) {
  // The section stays in the address, so a refresh opens the same one.
  const [section, setSection] = useState<Section>(() => {
    const h = window.location.hash.slice(1);
    return isSection(h) ? h : "overview";
  });
  const [filters, setFilters] = useState<Record<string, string>>({});
  const call = useCallback(async (url: string, method?: string, body?: unknown) => {
    const r = await api(url, method, body);
    if (r.signedOut) onSignedOut();
    return r;
  }, [onSignedOut]);
  const open = useCallback((to: Section, f: Record<string, string> = {}) => {
    setFilters(f);
    setSection(to);
    window.history.replaceState(null, "", `#${to}`);
    window.scrollTo({ top: 0, behavior: "instant" });
  }, []);
  const show = useCallback((f: Record<string, string>) => open("students", f), [open]);
  const name = MENU.flatMap(([, items]) => items as readonly (readonly [string, string])[]).find(([k]) => k === section)![1];
  return (
    <div className="py-8 md:py-10">
      <div className="flex items-center justify-between gap-4 border-b border-line pb-5">
        <p className="font-display text-[1.6rem] leading-none font-medium">Admin</p>
        <button type="button" className={btn} onClick={async () => { await call("/api/admin/logout", "POST"); onSignedOut(); }}>Sign out</button>
      </div>
      <div className="mt-6 lg:grid lg:grid-cols-[210px_minmax(0,1fr)] lg:gap-9">
        <div className="mb-6 lg:hidden">
          <label htmlFor="admin-section" className="mb-1.5 block text-[0.92rem] text-mute">Section</label>
          <Select id="admin-section" value={section} onChange={(e) => open(e.target.value as Section)}>
            {MENU.map(([group, items]) => <optgroup key={group} label={group}>{items.map(([k, label]) => <option key={k} value={k}>{label}</option>)}</optgroup>)}
          </Select>
        </div>
        <nav aria-label="Admin sections" className="max-lg:hidden">
          <div className="sticky top-[96px] grid max-h-[calc(100dvh-110px)] gap-5 overflow-y-auto pb-4 [scrollbar-width:thin]">
            {MENU.map(([group, items]) => (
              <div key={group}>
                <p className="mb-1.5 px-3 text-[0.82rem] text-mute">{group}</p>
                <ul>{items.map(([k, label]) => (
                  <li key={k}><button type="button" aria-current={k === section ? "page" : undefined} onClick={() => open(k)} className={cn("w-full rounded-[10px] px-3 py-2 text-left text-[0.96rem] leading-snug transition-colors", k === section ? "bg-surface font-semibold text-apricot" : "text-soft hover:bg-surface hover:text-paper")}>{label}</button></li>
                ))}</ul>
              </div>
            ))}
          </div>
        </nav>
        <div className="min-w-0">
          <h1 className="font-display text-[2rem] leading-tight font-medium">{name}</h1>
          <p className="mt-1.5 mb-6 max-w-[70ch] text-soft">{ABOUT[section]}</p>
          {section === "overview" && <Overview call={call} show={show} open={open} />}
          {section === "visitors" && <Visitors call={call} />}
          {section === "team-links" && <Table key="team-links" call={call} name="team-links" empty="No links yet." onRow={(r) => show({ link: String(r.link).split("/").pop()! })} rowLabel="See who" />}
          {section === "students" && <Students key={JSON.stringify(filters)} call={call} start={filters} />}
          {section === "student-numbers" && <StudentNumbers call={call} show={show} />}
          {section === "topics" && <Topics call={call} show={show} />}
          {section === "invites" && (
            <div className="grid grid-cols-[minmax(0,1fr)] gap-10">
              <Part title="Students who invited friends"><Table key="inviters" call={call} name="inviters" empty="Nobody has invited a friend yet." /></Part>
              <Part title="Every friend who joined"><Table key="invites" call={call} name="invites" empty="Nobody has joined from an invite yet." /></Part>
            </div>
          )}
          {section === "questions" && <Table key="questions" call={call} name="questions" empty="No questions yet." />}
          {section === "mentors" && <Table key="mentors" call={call} name="mentors" empty="No mentor applications yet." actions />}
          {section === "mentor-numbers" && <MentorNumbers call={call} />}
          {section === "messages" && <Table key="messages" call={call} name="messages" empty="No messages yet." actions />}
          {section === "student-emails" && <Table key="emails" call={call} name="emails" empty="No emails yet." />}
          {section === "mentor-emails" && <Table key="mentor-emails" call={call} name="mentor-emails" empty="No mentor emails yet." />}
          {section === "activity" && <Table key="activity" call={call} name="activity" empty="Nothing has happened yet." />}
          {section === "downloads" && <Downloads />}
        </div>
      </div>
    </div>
  );
}

type Call = (url: string, method?: string, body?: unknown) => Promise<Api>;

function Part({ title: heading, children }: { title: string; children: React.ReactNode }) {
  return <section className="min-w-0"><h2 className="mb-3 text-[1.15rem] font-semibold">{heading}</h2>{children}</section>;
}

function Overview({ call, show, open }: { call: Call; show: (f: Record<string, string>) => void; open: (s: Section) => void }) {
  const [d, setD] = useState<Api | null>(null);
  const [sending, setSending] = useState("");
  const [round, setRound] = useState(0);
  useEffect(() => {
    let stop = false;
    const load = () => void call("/api/admin/overview").then((r) => !stop && setD(r));
    load();
    const t = window.setInterval(() => document.visibilityState === "visible" && load(), 30_000);
    return () => {
      stop = true;
      window.clearInterval(t);
    };
  }, [call, round]);
  if (!d) return <Loading />;
  if (!d.ok) return <p role="alert" className="py-16 text-center text-[#ff9f9f]">{d.error}</p>;

  const t = d.totals as Record<string, number>, v = d.visits as Record<string, number>, p = d.problems as Record<string, number>;
  const unsent = d.unsent as number, mentorsWaiting = d.mentorsWaiting as number;
  const busy = sending.startsWith("Sending");
  const sendAll = async (who: "students" | "mentors" | "priority") => {
    if (busy) return;
    let since: string | undefined, sent = 0, failed = 0;
    for (;;) {
      setSending(`Sending… ${sent} sent`);
      const r: Api = await call("/api/admin/send-welcome", "POST", { since, who });
      if (!r.ok) {
        setSending(r.error ?? "Stopped.");
        break;
      }
      sent += r.sent as number;
      failed += r.failed as number;
      since = r.since as string;
      if (!r.more) {
        setSending(`${sent} sent${failed ? `, ${failed} failed. See ${who === "mentors" ? "Mentor" : "Student"} emails.` : "."}`);
        break;
      }
    }
    setRound((x) => x + 1);
  };
  const many = (n: number, one: string, more: string) => `${n} ${n === 1 ? one : more}`;
  const todo: [string, string, () => void][] = [];
  if (!d.emailConnected) todo.push(["Email isn't connected yet, so nothing is being sent.", "See emails", () => open("student-emails")]);
  if (unsent) todo.push([`${many(unsent, "student hasn't", "students haven't")} had their welcome email.`, "Send now", () => void sendAll("students")]);
  const priorityWaiting = d.priorityWaiting as number;
  if (priorityWaiting) todo.push([`${many(priorityWaiting, "student has", "students have")} 3 friends but no priority email yet.`, "Send now", () => void sendAll("priority")]);
  if (mentorsWaiting) todo.push([`${many(mentorsWaiting, "mentor hasn't", "mentors haven't")} had their confirmation email.`, "Send now", () => void sendAll("mentors")]);
  if (t.flagged) todo.push([`${many(t.flagged, "sign-up looks", "sign-ups look")} unusual, such as a throwaway email.`, "Check", () => show({ status: "flagged" })]);
  if (t.bounced) todo.push([`${many(t.bounced, "student's email", "students' emails")} bounced, so we can't reach them.`, "See who", () => show({ status: "bounced" })]);
  if (p.messages) todo.push([`${many(p.messages, "contact message", "contact messages")} didn't reach your inbox.`, "Read", () => open("messages")]);
  if (p.emails) todo.push([`${many(p.emails, "email", "emails")} failed in the last 30 days.`, "See why", () => open("student-emails")]);

  const groups: [string, [string, number, (() => void) | null][]][] = [
    ["Students", [
      ["On the waitlist", t.total, () => show({})], ["Joined today", t.today, null], ["Joined in the last 7 days", t.week, null], ["Finished both steps", t.total - t.unfinished, () => show({ status: "finished" })],
      ["Stopped after step 1", t.unfinished, () => show({ status: "unfinished" })], ["Invited by a friend", t.invited, () => show({ status: "invited" })], ["Have priority access", t.priority, () => show({ status: "priority" })], ["Removed", t.removed, () => show({ status: "removed" })],
    ]],
    ["Website, mentors and messages", [
      ["Visits today", v.today, () => open("visitors")], ["Visits in the last 7 days", v.week, () => open("visitors")], ["Mentor applications", d.mentors as number, () => open("mentors")], ["Contact messages", d.messages as number, () => open("messages")],
    ]],
  ];
  return (
    <div className="grid gap-8">
      <section>
        <h2 className="mb-3 text-[1.15rem] font-semibold">Needs you</h2>
        {todo.length ? (
          <ul className="divide-y divide-line rounded-[16px] border border-apricot/35 bg-apricot/[0.06] px-5">
            {todo.map(([text, action, go]) => <li key={text} className="flex flex-wrap items-center justify-between gap-3 py-3.5"><span className="text-paper">{text}</span><button type="button" className={btn} aria-disabled={busy} onClick={go}>{action}</button></li>)}
          </ul>
        ) : <p className={cn(card, "text-soft")}>Nothing right now. All emails went out and no sign-up looks unusual.</p>}
        <p aria-live="polite" className={cn("mt-3 text-apricot", !sending && "hidden")}>{sending}</p>
      </section>
      {groups.map(([heading, stats]) => (
        <section key={heading}>
          <h2 className="mb-3 text-[1.15rem] font-semibold">{heading}</h2>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            {stats.map(([label, n, go]) => (
              <button key={label} type="button" disabled={!go} onClick={() => go?.()} className={cn(card, "p-4 text-left transition-colors enabled:hover:border-mute")}>
                <span className="font-display block text-[2rem] leading-none font-medium text-paper tabular-nums">{n}</span>
                <span className="mt-2 block text-[0.9rem] text-soft">{label}</span>
              </button>
            ))}
          </div>
        </section>
      ))}
      <div className="grid gap-5 xl:grid-cols-2">
        <Daily title="Sign-ups, last 30 days" noun="sign-ups" rows={d.days as Day[]} />
        <Daily title="Visits, last 30 days" noun="visits" rows={d.visitDays as Day[]} />
      </div>
      <div className="grid gap-5 xl:grid-cols-2">
        <TeamLinks rows={d.links as LinkRow[]} onPick={(link) => show({ link })} />
        <Bars title="Most friends invited" rows={(d.top as { name: string; n: number; referral_code: string }[]).map((x) => ({ label: `${x.name} (${x.referral_code})`, n: x.n }))} onPick={(l) => show({ q: l.match(/\((\w+)\)$/)?.[1] ?? l })} />
      </div>
    </div>
  );
}

const Loading = () => <p role="status" className="py-16 text-center text-mute">Loading…</p>;

function useInsights(call: Call, days = 30) {
  const [d, setD] = useState<Api | null>(null);
  useEffect(() => {
    let stop = false;
    void call(`/api/admin/insights?days=${days}`).then((r) => !stop && setD(r));
    return () => {
      stop = true;
    };
  }, [call, days]);
  return d;
}
const grid = "grid items-start gap-5 md:grid-cols-2";

const RANGES: [number, string][] = [[7, "Last 7 days"], [30, "Last 30 days"], [90, "Last 90 days"], [365, "Last year"], [0, "All time"]];
function Visitors({ call }: { call: Call }) {
  const [days, setDays] = useState(30);
  const d = useInsights(call, days);
  const daily = (d?.daily as (Day & { joined: number })[]) ?? [];
  const visits = daily.reduce((a, x) => a + x.n, 0), joined = daily.reduce((a, x) => a + x.joined, 0);
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-8">
      <div className="flex flex-wrap gap-2" role="group" aria-label="Time">
        {RANGES.map(([n, label]) => <button key={n} type="button" aria-pressed={n === days} onClick={() => setDays(n)} className={cn(btn, n === days && "border-apricot text-apricot")}>{label}</button>)}
      </div>
      {!d ? <Loading /> : !d.ok ? <p role="alert" className="text-[#ff9f9f]">{d.error}</p> : (
        <>
          <p className="text-[1.05rem] text-soft"><strong className="text-paper">{visits}</strong> {visits === 1 ? "visit" : "visits"} and <strong className="text-paper">{joined}</strong> {joined === 1 ? "sign-up" : "sign-ups"} in this time.</p>
          <div className="grid gap-5 xl:grid-cols-2">
            <Daily title="Visits" noun="visits" rows={daily} />
            <Daily title="Sign-ups" noun="sign-ups" rows={daily.map((x) => ({ day: x.day, n: x.joined }))} />
          </div>
          <div className={grid}>
            <Bars title="Where they came from" rows={d.sources as Count[]} />
            <Bars title="First page they opened" rows={d.pages as Count[]} />
          </div>
        </>
      )}
      <Part title="Every day, page and place (all time)"><Table key="visits" call={call} name="visits" empty="No visits counted yet." /></Part>
    </div>
  );
}

function StudentNumbers({ call, show }: { call: Call; show: (f: Record<string, string>) => void }) {
  const d = useInsights(call);
  if (!d) return <Loading />;
  if (!d.ok) return <p role="alert" className="text-[#ff9f9f]">{d.error}</p>;
  return (
    <div className={grid}>
      <Bars title="How far they got" rows={d.steps as Count[]} onPick={(l) => show({ status: l.startsWith("Finished") ? "finished" : "unfinished" })} />
      <Bars title="Grade" rows={d.grades as Count[]} onPick={(l) => show({ grade: l.startsWith("Other") ? "Other" : l.replace("Grade ", "") })} />
      <Bars title="Topics they like" rows={d.topics as Count[]} onPick={(l) => show({ topic: l })} />
      <Bars title="How they heard about Lattic" rows={d.heard as Count[]} onPick={(l) => show(l === "Not answered yet" ? { status: "unfinished" } : { heard: l })} />
      <Bars title="City" rows={d.cities as Count[]} onPick={(l) => show({ city: l })} />
      <Bars title="School" rows={d.schools as Count[]} onPick={(l) => show({ school: l })} />
      <Bars title="Joined from a team link" rows={d.links as Count[]} onPick={(l) => show({ link: l })} />
      <Bars title="App or website they came from" rows={d.cameFrom as Count[]} />
      <Bars title="Country of their mobile number" rows={d.countries as Count[]} />
      <Bars title={'What they typed under "Other"'} rows={d.heardOther as Count[]} />
    </div>
  );
}

function Topics({ call, show }: { call: Call; show: (f: Record<string, string>) => void }) {
  const d = useInsights(call);
  if (!d) return <Loading />;
  if (!d.ok) return <p role="alert" className="text-[#ff9f9f]">{d.error}</p>;
  const topics = d.topics as Count[];
  const entries = topics.reduce((sum, t) => sum + t.n, 0);
  const students = (d.steps as Count[]).find((s) => s.label.startsWith("Finished"))?.n ?? 0;
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-10">
      <p className="text-soft"><strong className="text-paper">{entries}</strong> topic {entries === 1 ? "entry" : "entries"} from <strong className="text-paper">{students}</strong> {students === 1 ? "student" : "students"}. Students choose topics in step 2, so anyone who stopped after step 1 isn&apos;t here yet.</p>
      <Part title="Students in each topic"><Table key="topics" call={call} name="topics" empty="No topics yet." onRow={(r) => show({ topic: String(r.topic) })} rowLabel="See students" /></Part>
      <Part title="Every entry"><Table key="topic-entries" call={call} name="topic-entries" empty="Nobody has chosen a topic yet." /></Part>
    </div>
  );
}

function MentorNumbers({ call }: { call: Call }) {
  const d = useInsights(call);
  if (!d) return <Loading />;
  if (!d.ok) return <p role="alert" className="text-[#ff9f9f]">{d.error}</p>;
  return (
    <div className={grid}>
      <Bars title="Stage" rows={d.degrees as Count[]} />
      <Bars title="Hours a week" rows={d.hours as Count[]} />
      <Bars title="Research field" rows={d.fields as Count[]} />
      <Bars title="Institution" rows={d.institutions as Count[]} />
      <Bars title="Emails to mentors" rows={d.mentorEmails as Count[]} />
    </div>
  );
}

const FILES: [string, string, string][] = [
  ["students", "All students", "Every detail about every student on the list"],
  ["team-links", "Team links", "Opened, joined and finished, for each person"],
  ["topics", "Topics", "How many students chose each topic, and their grades"],
  ["topic-entries", "Every topic entry", "One row for each topic a student chose"],
  ["visits", "Visits", "Totals for each day, page and place"],
  ["inviters", "Students who invited friends", "With how many friends count"],
  ["invites", "Every friend who joined", "Who invited whom"],
  ["questions", "Research questions", "With the student's name, grade and topics"],
  ["mentors", "Mentor applications", "Full answers"],
  ["messages", "Contact messages", "Everything from the contact page"],
  ["emails", "Student emails", "Every email and what happened to it"],
  ["mentor-emails", "Mentor emails", "Every email and what happened to it"],
  ["activity", "Admin activity", "What was done here, and when"],
];
function Downloads() {
  return (
    <div className="grid gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-[16px] border border-apricot/35 bg-apricot/[0.06] p-5">
        <p className="max-w-[56ch] text-soft"><strong className="text-paper">Everything at once.</strong> One ZIP file with all the lists below, including removed students. Good for a weekly backup.</p>
        <a className="inline-flex items-center gap-2 rounded-[10px] bg-apricot px-5 py-3 font-semibold text-ink" href="/api/admin/export/everything" download><Download size={16} aria-hidden="true" />Download everything</a>
      </div>
      <p className="max-w-[70ch] text-soft">These files hold students&apos; names, emails and mobile numbers, and most of them are under 18. Share them only with team members who need them, never in a group chat or a public link.</p>
      <ul className="divide-y divide-line rounded-[16px] border border-line bg-surface px-5">
        {FILES.map(([k, label, about]) => (
          <li key={k} className="flex flex-wrap items-center justify-between gap-3 py-3.5">
            <span><span className="block font-medium text-paper">{label}</span><span className="text-[0.92rem] text-mute">{about}</span></span>
            <a className={btn} href={`/api/admin/export/${k}${k === "students" ? "?status=all" : ""}`} download aria-label={`Download ${label}`}><Download size={15} aria-hidden="true" />Download</a>
          </li>
        ))}
      </ul>
    </div>
  );
}

type LinkRow = { key: string; name: string; opened: number; joined: number };
function TeamLinks({ rows, onPick }: { rows: LinkRow[]; onPick: (key: string) => void }) {
  return (
    <section className={card}>
      <h2 className="font-semibold">Team links, all time</h2>
      <table className="mt-3 w-full text-[0.92rem] tabular-nums">
        <thead><tr className="text-left text-[0.82rem] text-mute"><th className="pb-1.5 font-normal">Link</th><th className="pb-1.5 text-right font-normal">Opened</th><th className="pb-1.5 pl-4 text-right font-normal">Joined</th></tr></thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.key} className="border-t border-line">
              <td className="py-1.5"><button type="button" className="text-soft hover:text-paper" onClick={() => onPick(r.key)}>/{r.key}</button></td>
              <td className="py-1.5 text-right">{r.opened}</td>
              <td className="py-1.5 pl-4 text-right font-semibold">{r.joined}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}

type Day = { day: string; n: number };
function Daily({ title, noun, rows }: { title: string; noun: string; rows: Day[] }) {
  const max = Math.max(0, ...rows.map((x) => x.n));
  return (
    <figure className={cn(card, "m-0 min-w-0")}>
      <figcaption className="font-semibold">{title}</figcaption>
      <div className="mt-5 flex h-[140px] items-end gap-[3px]" role="img" aria-label={`Daily ${noun}. Busiest day: ${max}. Today: ${rows.at(-1)?.n ?? 0}.`}>
        {rows.map((x) => <span key={x.day} title={`${x.day}: ${x.n}`} className="min-w-0 flex-1 rounded-t-[3px] bg-apricot" style={{ height: `${Math.max(x.n ? 4 : 1, (x.n / Math.max(1, max)) * 100)}%`, opacity: x.n ? 1 : 0.25 }} />)}
      </div>
      <div className="mt-2 flex justify-between text-[0.82rem] text-mute"><span>{rows[0]?.day}</span><span>Busiest day: {max}</span><span>Today</span></div>
    </figure>
  );
}

function Bars({ title, rows, onPick }: { title: string; rows: Count[]; onPick?: (label: string) => void }) {
  const [all, setAll] = useState(false);
  const max = Math.max(1, ...rows.map((r) => r.n));
  return (
    <section className={card}>
      <h2 className="font-semibold">{title}</h2>
      {!rows.length && <p className="mt-3 text-[0.95rem] text-mute">Nothing yet.</p>}
      <ul className="mt-3 grid gap-2.5">
        {(all ? rows : rows.slice(0, 10)).map((r) => {
          const inner = (
            <>
              <span className="flex justify-between gap-3 text-[0.92rem]"><span className="min-w-0 truncate text-soft">{r.label}</span><span className="font-semibold tabular-nums">{r.n}</span></span>
              <span className="mt-1 block h-1.5 rounded-full bg-line"><span className="block h-full rounded-full bg-sand" style={{ width: `${(r.n / max) * 100}%` }} /></span>
            </>
          );
          return <li key={r.label}>{onPick ? <button type="button" className="block w-full text-left" onClick={() => onPick(r.label)}>{inner}</button> : inner}</li>;
        })}
      </ul>
      {rows.length > 10 && <button type="button" className="mt-4 text-[0.92rem] font-medium text-apricot" onClick={() => setAll(!all)}>{all ? "Show fewer" : `Show all ${rows.length}`}</button>}
    </section>
  );
}

const STATUS = [["", "Everyone on the list"], ["unfinished", "Stopped after step 1"], ["finished", "Finished both steps"], ["priority", "Priority access"], ["invited", "Invited by a friend"], ["flagged", "Needs a look"], ["bounced", "Email bounced"], ["removed", "Removed"], ["all", "Everyone, even removed"]];

function Badge({ tone, children }: { tone: "mint" | "apricot" | "red" | "grey"; children: React.ReactNode }) {
  const tones = { mint: "bg-mint/15 text-mint", apricot: "bg-apricot/15 text-apricot", red: "bg-[#ff8a8a]/15 text-[#ff9f9f]", grey: "bg-line text-soft" };
  return <span className={cn("inline-block rounded-full px-2 py-1 text-[0.78rem] leading-none font-medium whitespace-nowrap", tones[tone])}>{children}</span>;
}
function Badges({ s }: { s: Dict }) {
  return (
    <span className="flex flex-wrap gap-1.5">
      {Boolean(s.removed_at) && <Badge tone="red">Removed</Badge>}
      {Number(s.friends) >= 3 && <Badge tone="mint">Priority</Badge>}
      {!s.completed_at && <Badge tone="grey">Step 1 only</Badge>}
      {Boolean(s.bounced_at) && <Badge tone="red">Bounced</Badge>}
      {(s.flags as string[]).map((f) => <Badge key={f} tone="apricot">{f}</Badge>)}
    </span>
  );
}

function Students({ call, start }: { call: Call; start: Record<string, string> }) {
  const [f, setF] = useState<Record<string, string>>(start);
  const [typed, setTyped] = useState(start.q ?? "");
  const [page, setPage] = useState(1);
  const [d, setD] = useState<Api | null>(null);
  const [open, setOpen] = useState<string | null>(null);
  const [round, setRound] = useState(0);
  const [full, setFull] = useState(false);
  const params = new URLSearchParams(Object.entries(f).filter(([, v]) => v)).toString();

  useEffect(() => {
    const t = window.setTimeout(() => {
      setF((o) => ((o.q ?? "") === typed ? o : { ...o, q: typed }));
      setPage((p) => (typed === (f.q ?? "") ? p : 1));
    }, 300);
    return () => window.clearTimeout(t);
  }, [typed, f.q]);
  useEffect(() => {
    let stop = false;
    void call(`/api/admin/students?${params}&page=${page}`).then((r) => !stop && setD(r));
    return () => {
      stop = true;
    };
  }, [call, params, page, round]);

  const set = (k: string, v: string) => {
    setF((o) => ({ ...o, [k]: v }));
    setPage(1);
  };
  const pickers: [string, string, (readonly [string, string])[]][] = [
    ["status", "Status", STATUS.map(([v, l]) => [v, l] as const)],
    ["grade", "Grade", [["", "Any grade"], ...GRADES.map((g) => [g, gradeLabel(g)] as const)]],
    ["topic", "Topic", [["", "Any topic"], ...TOPICS.map((x) => [x, x] as const)]],
    ["heard", "Heard from", [["", "Any source"], ...HEARD_FROM.map((x) => [x, x] as const)]],
    ["link", "Team link", [["", "Any link"], ...Object.entries(TEAM_LINKS)]],
    ["sort", "Order", [["", "Newest first"], ["oldest", "Oldest first"], ["friends", "Most friends"], ["name", "Name, A to Z"]]],
  ];
  const rows = (d?.rows as Dict[]) ?? [];
  return (
    <div>
      <div className="grid gap-2.5 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4">
        <div className="relative sm:col-span-2 md:col-span-3 xl:col-span-2">
          <Search size={16} className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-mute" aria-hidden="true" />
          <input aria-label="Search students" placeholder="Search anything" value={typed} onChange={(e) => setTyped(e.target.value)} className={cn(control, "py-2.5 pl-10")} />
        </div>
        {pickers.map(([k, label, options]) => (
          <Select key={k} id={`f-${k}`} aria-label={label} className="py-2.5" value={f[k] ?? ""} onChange={(e) => set(k, e.target.value)}>
            {options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </Select>
        ))}
      </div>
      {(f.city || f.school) && (
        <p className="mt-3 flex flex-wrap gap-2">
          {(["city", "school"] as const).filter((k) => f[k]).map((k) => <button key={k} type="button" className={btn} onClick={() => set(k, "")}>{k}: {f[k]} <X size={14} aria-label="Clear" /></button>)}
        </p>
      )}
      <div className="my-4 flex flex-wrap items-center justify-between gap-3">
        <p aria-live="polite" className="text-mute">{d ? (d.ok ? `${d.total} ${d.total === 1 ? "student" : "students"}` : d.error) : "Loading…"}</p>
        <div className="flex flex-wrap gap-2">
          <button type="button" className={btn} aria-pressed={full} onClick={() => setFull(!full)}>{full ? "Show main details" : "Show every detail"}</button>
          <button type="button" className={btn} onClick={() => setRound((x) => x + 1)}><RefreshCw size={15} aria-hidden="true" />Refresh</button>
          <a className={btn} href={`/api/admin/export/students?${params}`} download><Download size={15} aria-hidden="true" />Download this list</a>
        </div>
      </div>
      <div className="overflow-x-auto rounded-[16px] border border-line [scrollbar-color:#2a2e37_transparent]">
        {full ? (
          <table className="w-max border-collapse text-left text-[0.92rem]">
            <thead className="bg-surface text-mute"><tr><th scope="col" className="sticky left-0 bg-surface px-3.5 py-3 font-medium">Student</th>{LABELS.map(([k, l]) => <th key={k} scope="col" className="px-3.5 py-3 font-medium whitespace-nowrap">{l}</th>)}</tr></thead>
            <tbody>
              {rows.map((s) => (
                <tr key={String(s.id)} onClick={() => setOpen(String(s.id))} className="cursor-pointer border-t border-line align-top hover:bg-surface">
                  <td className="sticky left-0 bg-ink px-3.5 py-3"><button type="button" className="text-left font-semibold whitespace-nowrap text-paper">{String(s.name)}</button></td>
                  {LABELS.map(([k]) => <td key={k} className={cn("max-w-[320px] px-3.5 py-3 break-words text-soft", (k === "id" || k.endsWith("_at")) && "whitespace-nowrap max-w-none")}>{k.endsWith("_at") ? when(s[k]) || "—" : say(s[k])}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
        <table className="w-full min-w-[1080px] border-collapse text-left text-[0.92rem]">
          <thead className="bg-surface text-mute">
            <tr>{["Student", "Grade", "City", "School", "Topics", "Friends", "Joined from", "Heard from", "Joined", "Status"].map((h) => <th key={h} scope="col" className="px-3.5 py-3 font-medium whitespace-nowrap">{h}</th>)}</tr>
          </thead>
          <tbody>
            {rows.map((s) => (
              <tr key={String(s.id)} onClick={() => setOpen(String(s.id))} className="cursor-pointer border-t border-line align-top hover:bg-surface">
                <td className="px-3.5 py-3"><button type="button" className="text-left font-semibold text-paper">{String(s.name)}</button><span className="block text-[0.86rem] break-all text-mute">{String(s.email)}</span></td>
                <td className="px-3.5 py-3 whitespace-nowrap">{s.grade === "Other" ? say(s.grade_other) : String(s.grade)}</td>
                <td className="px-3.5 py-3">{say(s.city)}</td>
                <td className="px-3.5 py-3">{say(s.school)}</td>
                <td className="max-w-[210px] px-3.5 py-3">{say(s.topics)}</td>
                <td className="px-3.5 py-3 tabular-nums">{String(s.friends)}</td>
                <td className="px-3.5 py-3">{s.team_link ? <span className="font-medium text-apricot">{TEAM_LINKS[s.team_link as keyof typeof TEAM_LINKS] ?? String(s.team_link)}</span> : <span className="text-mute">{s.invited_by ? "Friend's invite" : "No team link"}</span>}</td>
                <td className="px-3.5 py-3">{s.invited_by ? `${s.invited_by}` : s.heard_from === "Other" ? say(s.heard_other) : say(s.heard_from)}</td>
                <td className="px-3.5 py-3 whitespace-nowrap">{when(s.created_at)}</td>
                <td className="px-3.5 py-3"><Badges s={s} /></td>
              </tr>
            ))}
          </tbody>
        </table>
        )}
        {d?.ok && !rows.length && <p className="p-10 text-center text-mute">No students match this.</p>}
      </div>
      <Pager page={page} pages={(d?.pages as number) ?? 1} onPage={setPage} />
      {open && <StudentDetail key={open} id={open} call={call} onOpen={setOpen} onClose={() => setOpen(null)} onChanged={() => setRound((x) => x + 1)} />}
    </div>
  );
}

function Pager({ page, pages, onPage }: { page: number; pages: number; onPage: (p: number) => void }) {
  if (pages <= 1) return null;
  return (
    <div className="mt-4 flex items-center justify-center gap-4">
      <button type="button" className={btn} disabled={page <= 1} onClick={() => onPage(page - 1)}>Previous</button>
      <span className="text-mute tabular-nums">{page} of {pages}</span>
      <button type="button" className={btn} disabled={page >= pages} onClick={() => onPage(page + 1)}>Next</button>
    </div>
  );
}

const LABELS: [string, string][] = [
  ["email", "Email"], ["phone", "Mobile"], ["phone_country", "Mobile country"], ["grade", "Grade"], ["grade_other", "Grade, if other"], ["city", "City"], ["school", "School"], ["topics", "Topics"], ["question", "Their question"],
  ["heard_from", "Heard from"], ["heard_other", "Heard from, if other"], ["referral_code", "Their invite code"], ["friends", "Friends who count"], ["invited_by", "Invited by"], ["invited_by_code", "Inviter's code"], ["referred_code", "Code they arrived with"],
  ["created_at", "Joined"], ["completed_at", "Finished step 2"], ["updated_at", "Last change"], ["email_status", "Welcome email"], ["bounced_at", "Email bounced"], ["removed_at", "Removed"], ["consent_text", "Agreed to"], ["consent_at", "Agreed on"],
  ["team_link", "Team link"], ["came_from", "App or website they came from"], ["source", "All link details"], ["network_id", "Network fingerprint"], ["flags", "Flags"], ["admin_note", "Admin note"], ["id", "Database ID"],
];

function StudentDetail({ id, call, onOpen, onClose, onChanged }: { id: string; call: Call; onOpen: (id: string) => void; onClose: () => void; onChanged: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [d, setD] = useState<Api | null>(null);
  const [edit, setEdit] = useState<Record<string, string> | null>(null);
  const [message, setMessage] = useState("");
  const [round, setRound] = useState(0);
  const [sure, setSure] = useState(false);
  useEffect(() => {
    dialog.current?.showModal();
  }, []);
  useEffect(() => {
    let stop = false;
    void call(`/api/admin/students/${id}`).then((r) => !stop && setD(r));
    return () => {
      stop = true;
    };
  }, [call, id, round]);
  const s = d?.student as Dict | undefined;

  const act = async (action: string) => {
    setMessage("Working…");
    const r = await call(`/api/admin/students/${id}`, "POST", { action });
    setMessage(r.ok ? "Done." : (r.error ?? "That didn't work."));
    onChanged();
    if (r.ok && action === "delete forever") return onClose();
    setRound((x) => x + 1);
  };
  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    const r = await call(`/api/admin/students/${id}`, "PATCH", edit);
    if (!r.ok) return setMessage(r.error ?? "That didn't save.");
    setMessage("Saved.");
    setEdit(null);
    onChanged();
    setRound((x) => x + 1);
  };
  const startEdit = () => s && setEdit({ name: String(s.name), email: String(s.email), grade: String(s.grade), gradeOther: String(s.grade_other ?? ""), city: String(s.city ?? ""), school: String(s.school ?? ""), question: String(s.question ?? ""), note: String(s.admin_note ?? "") });

  return (
    <dialog ref={dialog} onClose={onClose} onClick={(e) => e.target === dialog.current && dialog.current?.close()} aria-label="Student details" className="fixed inset-y-0 right-0 left-auto m-0 h-dvh max-h-none w-full max-w-[620px] overflow-y-auto overscroll-contain border-l border-line bg-surface p-0 text-paper backdrop:bg-black/60">
      <div className="p-5 md:p-8">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <h2 className="font-display text-[1.8rem] leading-tight font-medium break-words">{s ? String(s.name) : "Loading…"}</h2>
            {s && <div className="mt-2"><Badges s={s} /></div>}
          </div>
          <button type="button" aria-label="Close" onClick={() => dialog.current?.close()} className="grid size-10 shrink-0 place-items-center rounded-full border border-line"><X size={18} /></button>
        </div>
        {d && !d.ok && <p role="alert" className="mt-6 text-[#ff9f9f]">{d.error}</p>}
        <p aria-live="polite" className="mt-3 min-h-[1.5em] text-[0.95rem] text-apricot">{message}</p>

        {s && !edit && (
          <>
            <div className="flex flex-wrap gap-2">
              <button type="button" className={btn} onClick={startEdit}>Edit</button>
              <button type="button" className={btn} onClick={() => act("send welcome email")}>Send welcome email</button>
              {(s.flags as string[]).length > 0 && <button type="button" className={btn} onClick={() => act("clear flags")}>Looks fine, clear flags</button>}
              {s.removed_at ? <button type="button" className={btn} onClick={() => act("restore")}>Restore</button> : <button type="button" className={btn} onClick={() => act("remove")}>Remove from list</button>}
              {sure ? <button type="button" className={cn(btn, "border-[#ff8a8a] text-[#ff9f9f]")} onClick={() => act("delete forever")}>Yes, delete all their data</button> : <button type="button" className={btn} onClick={() => setSure(true)}>Delete forever</button>}
            </div>
            <dl className="mt-6 divide-y divide-line border-y border-line text-[0.95rem]">
              {LABELS.map(([k, label]) => (
                <div key={k} className="grid grid-cols-[150px_1fr] gap-4 py-2.5"><dt className="text-mute">{label}</dt><dd className="min-w-0 break-words text-soft">{k.endsWith("_at") ? when(s[k]) || "—" : say(s[k])}</dd></div>
              ))}
            </dl>
            <Sub title={`Friends invited (${(d!.friends as Dict[]).length})`}>
              {(d!.friends as Dict[]).map((f) => <li key={String(f.id)} className="py-2"><button type="button" className="font-medium text-apricot" onClick={() => onOpen(String(f.id))}>{String(f.name)}</button> <span className="text-mute">{String(f.email)}, {when(f.created_at)}{f.removed_at ? ", removed" : f.bounced_at ? ", bounced" : ""}</span></li>)}
            </Sub>
            <Sub title="Emails">
              {(d!.emails as Dict[]).map((m, i) => <li key={i} className="py-2">{String(m.kind)}: <strong>{String(m.status).replaceAll("_", " ")}</strong> <span className="text-mute">{String(m.to_email)}, {when(m.created_at)}{m.error ? `. ${m.error}` : ""}</span></li>)}
            </Sub>
            <Sub title="Admin activity">
              {(d!.activity as Dict[]).map((m, i) => <li key={i} className="py-2">{String(m.action)} <span className="break-words text-mute">{when(m.at)} {say(m.detail) === "—" ? "" : say(m.detail)}</span></li>)}
            </Sub>
          </>
        )}

        {edit && (
          <form onSubmit={save} noValidate className="grid gap-4">
            {([["name", "Name"], ["email", "Email"], ["city", "City"], ["school", "School"], ["question", "Their question"]] as const).map(([k, label]) => (
              <label key={k} className="grid gap-1.5 text-[0.92rem] text-soft">{label}<input className={control} value={edit[k]} onChange={(e) => setEdit({ ...edit, [k]: e.target.value })} /></label>
            ))}
            <label className="grid gap-1.5 text-[0.92rem] text-soft">Grade<Select id="edit-grade" value={edit.grade} onChange={(e) => setEdit({ ...edit, grade: e.target.value })}>{GRADES.map((g) => <option key={g} value={g}>{gradeLabel(g)}</option>)}</Select></label>
            {edit.grade === "Other" && <label className="grid gap-1.5 text-[0.92rem] text-soft">Grade, if other<input className={control} value={edit.gradeOther} onChange={(e) => setEdit({ ...edit, gradeOther: e.target.value })} /></label>}
            <label className="grid gap-1.5 text-[0.92rem] text-soft">Admin note (students never see this)<textarea rows={3} className={control} value={edit.note} onChange={(e) => setEdit({ ...edit, note: e.target.value })} /></label>
            <div className="flex gap-2"><button type="submit" className="rounded-[10px] bg-apricot px-6 py-3 font-semibold text-ink">Save</button><button type="button" className={btn} onClick={() => { setEdit(null); setMessage(""); }}>Cancel</button></div>
          </form>
        )}
      </div>
    </dialog>
  );
}

function Sub({ title, children }: { title: string; children: React.ReactNode[] }) {
  return (
    <section className="mt-7"><h3 className="font-semibold">{title}</h3><ul className="mt-1.5 divide-y divide-line text-[0.93rem] text-soft">{children.length ? children : <li className="py-2 text-mute">None.</li>}</ul></section>
  );
}

/** Any list: every column, straight from the database, with search and a download. */
function Table({ call, name, empty, actions = false, onRow, rowLabel }: { call: Call; name: string; empty: string; actions?: boolean; onRow?: (r: Dict) => void; rowLabel?: string }) {
  const [page, setPage] = useState(1);
  const [typed, setTyped] = useState("");
  const [q, setQ] = useState("");
  useEffect(() => {
    const t = window.setTimeout(() => {
      setQ(typed.trim());
      setPage(1);
    }, 300);
    return () => window.clearTimeout(t);
  }, [typed]);
  const [round, setRound] = useState(0);
  const [message, setMessage] = useState("");
  const [sure, setSure] = useState("");
  const act = async (id: string, action: string) => {
    setMessage("Working…");
    const r = await call(`/api/admin/${name}/${id}`, "POST", { action });
    setMessage(r.ok ? (action === "delete forever" ? "Deleted." : "Email sent.") : (r.error ?? "That didn't work."));
    setSure("");
    setRound((x) => x + 1);
  };
  const [d, setD] = useState<Api | null>(null);
  useEffect(() => {
    let stop = false;
    void call(`/api/admin/table/${name}?page=${page}&q=${encodeURIComponent(q)}`).then((r) => !stop && setD(r));
    return () => {
      stop = true;
    };
  }, [call, name, page, q, round]);
  const rows = (d?.rows as Dict[]) ?? [];
  const cols = rows.length ? Object.keys(rows[0]) : [];
  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2.5">
          <div className="relative w-[min(300px,80vw)]">
            <Search size={16} className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-mute" aria-hidden="true" />
            <input aria-label="Search this list" placeholder="Search this list" value={typed} onChange={(e) => setTyped(e.target.value)} className={cn(control, "py-2.5 pl-10")} />
          </div>
          <p aria-live="polite" className="text-mute">{d ? (d.ok ? `${d.total} ${q ? "found" : "in total"}` : d.error) : "Loading…"}</p>
        </div>
        <a className={btn} href={`/api/admin/export/${name}`} download><Download size={15} aria-hidden="true" />Download</a>
      </div>
      {message && <p role="status" className="mb-4 text-apricot">{message}</p>}
      <div className="overflow-x-auto rounded-[16px] border border-line [scrollbar-color:#2a2e37_transparent]">
        {rows.length > 0 && (
          <table className="w-full border-collapse text-left text-[0.9rem]">
            <thead className="bg-surface text-mute"><tr>{cols.map((c) => <th key={c} scope="col" className="px-3.5 py-3 font-medium whitespace-nowrap">{title(c)}</th>)}{(actions || onRow) && <th scope="col" className="px-3.5 py-3 font-medium">Actions</th>}</tr></thead>
            <tbody>{rows.map((r, i) => <tr key={i} className="border-t border-line align-top">{cols.map((c) => <td key={c} className={cn("px-3.5 py-3 break-words text-soft", !/^id$|_id$/.test(c) && "max-w-[340px]", LONG.has(c) ? "min-w-[280px]" : "min-w-[90px]")}><Cell name={c} value={r[c]} /></td>)}{onRow && <td className="px-3.5 py-2"><button type="button" className={cn(btn, "whitespace-nowrap")} onClick={() => onRow(r)}>{rowLabel}</button></td>}{actions && (
              <td className="px-3.5 py-3">
                <div className="flex w-max flex-col gap-2">
                  <button type="button" className={btn} onClick={() => void act(String(r.id), "send email")}>{name === "messages" ? "Email it to us again" : "Send email again"}</button>
                  {sure === r.id ? <button type="button" className={cn(btn, "border-[#ff8a8a] text-[#ff9f9f]")} onClick={() => void act(String(r.id), "delete forever")}>Yes, delete it</button> : <button type="button" className={btn} onClick={() => setSure(String(r.id))}>Delete forever</button>}
                </div>
              </td>
            )}</tr>)}</tbody>
          </table>
        )}
        {d?.ok && !rows.length && <p className="p-10 text-center text-mute">{q ? "Nothing matches this search." : empty}</p>}
      </div>
      <Pager page={page} pages={(d?.pages as number) ?? 1} onPage={setPage} />
    </div>
  );
}

const LONG = new Set(["why", "message", "question", "agreed_to", "detail", "subject"]);
/** Dates, emails and web links are shown so they can be used, not only read. */
function Cell({ name, value }: { name: string; value: unknown }) {
  if (name === "at" || name.endsWith("_at")) return <span className="whitespace-nowrap">{when(value) || "—"}</span>;
  if (name === "profile_url" && typeof value === "string" && /^https?:\/\//i.test(value)) return <a className="text-apricot underline underline-offset-4" href={value} target="_blank" rel="noopener noreferrer">{value}</a>;
  if (name === "id" || name.endsWith("_id") || name.startsWith("last_") || name === "date") return <span className="whitespace-nowrap">{say(value)}</span>;
  if (name === "email" && value) return <a className="underline decoration-line underline-offset-4 hover:text-paper" href={`mailto:${value}`}>{String(value)}</a>;
  return <>{say(value)}</>;
}
