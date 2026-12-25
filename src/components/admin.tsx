"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Download, RefreshCw, Search, X } from "lucide-react";
import { ADMIN_GRADES, gradeLabel, HEARD_FROM, TOPICS } from "@/lib/waitlist";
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
const say = (v: unknown): string => (v === null || v === undefined || v === "" ? "—" : Array.isArray(v) ? v.join(", ") || "—" : typeof v === "object" ? (Object.keys(v).length ? JSON.stringify(v) : "—") : String(v));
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

const TABS = ["Overview", "Students", "Student emails", "Mentors", "Mentor emails", "Messages", "Activity"] as const;

function Dashboard({ onSignedOut }: { onSignedOut: () => void }) {
  const [tab, setTab] = useState<(typeof TABS)[number]>("Overview");
  const [filters, setFilters] = useState<Record<string, string>>({});
  const call = useCallback(async (url: string, method?: string, body?: unknown) => {
    const r = await api(url, method, body);
    if (r.signedOut) onSignedOut();
    return r;
  }, [onSignedOut]);
  const show = (f: Record<string, string>) => {
    setFilters(f);
    setTab("Students");
  };
  return (
    <div className="py-8 md:py-12">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-display text-[2.2rem] leading-none font-medium">Admin</h1>
        <button type="button" className={btn} onClick={async () => { await call("/api/admin/logout", "POST"); onSignedOut(); }}>Sign out</button>
      </div>
      <nav aria-label="Admin sections" className="mt-6 flex gap-1.5 overflow-x-auto border-b border-line [scrollbar-width:none]">
        {TABS.map((t) => (
          <button key={t} type="button" aria-current={t === tab ? "page" : undefined} onClick={() => { setFilters({}); setTab(t); }} className={cn("-mb-px border-b-2 px-3.5 py-3 text-[0.98rem] font-medium whitespace-nowrap", t === tab ? "border-b-apricot text-paper" : "border-b-transparent text-mute hover:text-paper")}>{t}</button>
        ))}
      </nav>
      <div className="mt-7">
        {tab === "Overview" && <Overview call={call} show={show} openTab={setTab} />}
        {tab === "Students" && <Students key={JSON.stringify(filters)} call={call} start={filters} />}
        {tab === "Student emails" && <Table key="emails" call={call} name="emails" empty="No emails yet." />}
        {tab === "Mentors" && <Table key="mentors" call={call} name="mentors" empty="No mentor applications yet." actions />}
        {tab === "Mentor emails" && <Table key="mentor-emails" call={call} name="mentor-emails" empty="No mentor emails yet." />}
        {tab === "Messages" && <Table key="messages" call={call} name="messages" empty="No messages yet." actions />}
        {tab === "Activity" && <Table key="activity" call={call} name="activity" empty="Nothing has happened yet." />}
      </div>
    </div>
  );
}

type Call = (url: string, method?: string, body?: unknown) => Promise<Api>;

function Overview({ call, show, openTab }: { call: Call; show: (f: Record<string, string>) => void; openTab: (t: "Mentors" | "Messages") => void }) {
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
  if (!d) return <p role="status" className="py-16 text-center text-mute">Loading…</p>;
  if (!d.ok) return <p role="alert" className="py-16 text-center text-[#ff9f9f]">{d.error}</p>;

  const t = d.totals as Record<string, number>;
  const v = d.visits as Record<string, number>;
  const unsent = d.unsent as number;
  const mentorsWaiting = d.mentorsWaiting as number;
  const sendAll = async (who: "students" | "mentors") => {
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
        setSending(`${sent} sent${failed ? `, ${failed} failed. See the ${who === "mentors" ? "Mentor" : "Student"} emails tab.` : "."}`);
        break;
      }
    }
    setRound((x) => x + 1);
  };
  const stats: [string, number, Record<string, string> | null][] = [
    ["On the waitlist", t.total, {}], ["Joined today", t.today, null], ["Last 7 days", t.week, null], ["Stopped after step 1", t.unfinished, { status: "unfinished" }],
    ["Invited by a friend", t.invited, { status: "invited" }], ["Priority access", t.priority, { status: "priority" }], ["Needs a look", t.flagged, { status: "flagged" }], ["Email bounced", t.bounced, { status: "bounced" }],
    ["Removed", t.removed, { status: "removed" }], ["Mentor applications", d.mentors as number, null], ["Contact messages", d.messages as number, null],
    ["Visits today", v.today, null], ["Visits, last 7 days", v.week, null], ["All visits since counting began", v.total, null],
  ];
  return (
    <div className="grid gap-5">
      {(!d.emailConnected || unsent > 0) && (
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-[16px] border border-apricot/35 bg-apricot/[0.07] p-5">
          <p className="max-w-[62ch] text-soft">
            {!d.emailConnected ? <><strong className="text-paper">Email isn&apos;t connected yet.</strong> Sign-ups are saving. {unsent} students are waiting for their welcome email, and you can send them all from here once it&apos;s connected.</> : <><strong className="text-paper">{unsent} students</strong> haven&apos;t had their welcome email.</>}
          </p>
          {Boolean(d.emailConnected) && <button type="button" className={btn} aria-disabled={sending.startsWith("Sending")} onClick={() => !sending.startsWith("Sending") && void sendAll("students")}>Send them now</button>}
        </div>
      )}
      {Boolean(d.emailConnected) && mentorsWaiting > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-[16px] border border-sand/35 bg-sand/[0.07] p-5">
          <p className="text-soft"><strong className="text-paper">{mentorsWaiting} {mentorsWaiting === 1 ? "mentor" : "mentors"}</strong> {mentorsWaiting === 1 ? "hasn't" : "haven't"} had a confirmation email.</p>
          <button type="button" className={btn} aria-disabled={sending.startsWith("Sending")} onClick={() => !sending.startsWith("Sending") && void sendAll("mentors")}>Send to mentors</button>
        </div>
      )}
      <p aria-live="polite" className={cn("text-soft", !sending && "hidden")}>{sending}</p>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
        {stats.map(([label, n, f]) => (
          <button key={label} type="button" disabled={!f && label !== "Mentor applications" && label !== "Contact messages"} onClick={() => (f ? show(f) : openTab(label === "Contact messages" ? "Messages" : "Mentors"))} className={cn(card, "p-4 text-left transition-colors enabled:hover:border-mute")}>
            <span className="font-display block text-[2rem] leading-none font-medium text-paper tabular-nums">{n}</span>
            <span className="mt-2 block text-[0.88rem] text-mute">{label}</span>
          </button>
        ))}
      </div>
      <div className="grid gap-5 lg:grid-cols-2">
        <Daily title="Visits, last 30 days" noun="visits" rows={d.visitDays as Day[]} />
        <Daily title="Sign-ups, last 30 days" noun="sign-ups" rows={d.days as Day[]} />
      </div>
      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        <TeamLinks rows={d.links as LinkRow[]} onPick={(link) => show({ link })} />
        <Bars title="Where visitors came from, last 30 days" rows={d.visitSources as Count[]} />
        <Bars title="First page they opened, last 30 days" rows={d.visitPages as Count[]} />
        <Bars title="Grade" rows={d.grades as Count[]} onPick={(l) => show({ grade: l.replace("Grade ", "") })} />
        <Bars title="Topics" rows={d.topics as Count[]} onPick={(l) => show({ topic: l })} />
        <Bars title="How they heard" rows={d.heard as Count[]} onPick={(l) => show(l === "Not answered yet" ? { status: "unfinished" } : { heard: l })} />
        <Bars title="City" rows={d.cities as Count[]} onPick={(l) => show({ city: l })} />
        <Bars title="School" rows={d.schools as Count[]} onPick={(l) => show({ school: l })} />
        <Bars title="Student welcome emails" rows={d.emails as Count[]} />
        <Bars title="Mentor confirmation emails" rows={d.mentorEmails as Count[]} />
        <Bars title="Most friends invited" rows={(d.top as { name: string; n: number; referral_code: string }[]).map((x) => ({ label: `${x.name} (${x.referral_code})`, n: x.n }))} onPick={(l) => show({ q: l.match(/\((\w+)\)$/)?.[1] ?? l })} />
      </div>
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
  const max = Math.max(1, ...rows.map((r) => r.n));
  return (
    <section className={card}>
      <h2 className="font-semibold">{title}</h2>
      {!rows.length && <p className="mt-3 text-[0.95rem] text-mute">Nothing yet.</p>}
      <ul className="mt-3 grid gap-2.5">
        {rows.map((r) => {
          const inner = (
            <>
              <span className="flex justify-between gap-3 text-[0.92rem]"><span className="min-w-0 truncate text-soft">{r.label}</span><span className="font-semibold tabular-nums">{r.n}</span></span>
              <span className="mt-1 block h-1.5 rounded-full bg-line"><span className="block h-full rounded-full bg-sand" style={{ width: `${(r.n / max) * 100}%` }} /></span>
            </>
          );
          return <li key={r.label}>{onPick ? <button type="button" className="block w-full text-left" onClick={() => onPick(r.label)}>{inner}</button> : inner}</li>;
        })}
      </ul>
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
    ["grade", "Grade", [["", "Any grade"], ...ADMIN_GRADES.map((g) => [g, gradeLabel(g)] as const)]],
    ["topic", "Topic", [["", "Any topic"], ...TOPICS.map((x) => [x, x] as const)]],
    ["heard", "Heard from", [["", "Any source"], ...HEARD_FROM.map((x) => [x, x] as const)]],
    ["link", "Team link", [["", "Any link"], ...Object.entries(TEAM_LINKS)]],
    ["sort", "Order", [["", "Newest first"], ["oldest", "Oldest first"], ["friends", "Most friends"], ["name", "Name, A to Z"]]],
  ];
  const rows = (d?.rows as Dict[]) ?? [];
  return (
    <div>
      <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-7">
        <div className="relative sm:col-span-2 lg:col-span-1">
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
        <div className="flex gap-2">
          <button type="button" className={btn} onClick={() => setRound((x) => x + 1)}><RefreshCw size={15} aria-hidden="true" />Refresh</button>
          <a className={btn} href={`/api/admin/export/students?${params}`} download><Download size={15} aria-hidden="true" />Download this list</a>
        </div>
      </div>
      <div className="overflow-x-auto rounded-[16px] border border-line [scrollbar-color:#2a2e37_transparent]">
        <table className="w-full min-w-[980px] border-collapse text-left text-[0.92rem]">
          <thead className="bg-surface text-mute">
            <tr>{["Student", "Grade", "City", "School", "Topics", "Friends", "Heard from", "Joined", "Status"].map((h) => <th key={h} scope="col" className="px-3.5 py-3 font-medium whitespace-nowrap">{h}</th>)}</tr>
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
                <td className="px-3.5 py-3">{s.invited_by ? `${s.invited_by}` : s.heard_from === "Other" ? say(s.heard_other) : say(s.heard_from)}</td>
                <td className="px-3.5 py-3 whitespace-nowrap">{when(s.created_at)}</td>
                <td className="px-3.5 py-3"><Badges s={s} /></td>
              </tr>
            ))}
          </tbody>
        </table>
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
  ["source", "Link details"], ["network_id", "Network fingerprint"], ["flags", "Flags"], ["admin_note", "Admin note"], ["id", "Database ID"],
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
            <label className="grid gap-1.5 text-[0.92rem] text-soft">Grade<Select id="edit-grade" value={edit.grade} onChange={(e) => setEdit({ ...edit, grade: e.target.value })}>{ADMIN_GRADES.map((g) => <option key={g} value={g}>{gradeLabel(g)}</option>)}</Select></label>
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

/** Emails, mentor applications and activity: every column, straight from the database. */
function Table({ call, name, empty, actions = false }: { call: Call; name: string; empty: string; actions?: boolean }) {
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
  const [page, setPage] = useState(1);
  const [d, setD] = useState<Api | null>(null);
  useEffect(() => {
    let stop = false;
    void call(`/api/admin/table/${name}?page=${page}`).then((r) => !stop && setD(r));
    return () => {
      stop = true;
    };
  }, [call, name, page, round]);
  const rows = (d?.rows as Dict[]) ?? [];
  const cols = rows.length ? Object.keys(rows[0]) : [];
  const title = (c: string) => (c === "at" ? "Time" : c.replace(/_/g, " ").replace(/^./, (x) => x.toUpperCase()));
  return (
    <div>
      <div className="mb-4 flex items-center justify-between gap-3">
        <p aria-live="polite" className="text-mute">{d ? (d.ok ? `${d.total} in total` : d.error) : "Loading…"}</p>
        <a className={btn} href={`/api/admin/export/${name}`} download><Download size={15} aria-hidden="true" />Download</a>
      </div>
      {message && <p role="status" className="mb-4 text-apricot">{message}</p>}
      <div className="overflow-x-auto rounded-[16px] border border-line [scrollbar-color:#2a2e37_transparent]">
        {rows.length > 0 && (
          <table className="w-full border-collapse text-left text-[0.9rem]">
            <thead className="bg-surface text-mute"><tr>{cols.map((c) => <th key={c} scope="col" className="px-3.5 py-3 font-medium whitespace-nowrap">{title(c)}</th>)}{actions && <th scope="col" className="px-3.5 py-3 font-medium">Actions</th>}</tr></thead>
            <tbody>{rows.map((r, i) => <tr key={i} className="border-t border-line align-top">{cols.map((c) => <td key={c} className="max-w-[340px] min-w-[110px] px-3.5 py-3 break-words text-soft">{c === "at" || c.endsWith("_at") ? when(r[c]) : say(r[c])}</td>)}{actions && (
              <td className="px-3.5 py-3">
                <div className="flex w-max flex-col gap-2">
                  <button type="button" className={btn} onClick={() => void act(String(r.id), "send email")}>{name === "messages" ? "Email it to us again" : "Send email again"}</button>
                  {sure === r.id ? <button type="button" className={cn(btn, "border-[#ff8a8a] text-[#ff9f9f]")} onClick={() => void act(String(r.id), "delete forever")}>Yes, delete it</button> : <button type="button" className={btn} onClick={() => setSure(String(r.id))}>Delete forever</button>}
                </div>
              </td>
            )}</tr>)}</tbody>
          </table>
        )}
        {d?.ok && !rows.length && <p className="p-10 text-center text-mute">{empty}</p>}
      </div>
      <Pager page={page} pages={(d?.pages as number) ?? 1} onPage={setPage} />
    </div>
  );
}
