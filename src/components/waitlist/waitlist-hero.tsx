"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { gsap, prefersReducedMotion } from "@/lib/motion";
import type { Country } from "@/lib/countries";
import { cleanCode, CODE_PATTERN, fieldErrors, GRADES, gradeLabel, HEARD_FROM, MAX_TOPICS, stepOneSchema, stepTwoSchema, suggestEmail, topicLabel, TOPICS } from "@/lib/waitlist";
import { control, ErrorText, Field, FormAlert, Honeypot, invalid, Row, Select, Submit } from "@/components/form-fields";
import { Container, Dot } from "@/components/primitives";
import { teamLink } from "@/lib/team-links";
import { HeroLight } from "@/components/hero-light";
import { earlyValues, useEarlySubmit } from "@/lib/early";
import { cn } from "@/lib/utils";
import { CountryPicker } from "./country-picker";
import { useStudent } from "./invite-panel";
import { PageLink, quietLink, StatusCard } from "./status-card";
import { DONE_KEY, DRAFT_KEY, OFFLINE, randomKey, REF_KEY, send, store, STUDENT_KEY, type Errors } from "./client";

const EMPTY = {
  name: "", email: "", grade: "", gradeOther: "", consent: false,
  city: "", school: "", topics: [] as string[], question: "", phoneCountry: "IN", phone: "", heardFrom: "", heardOther: "", code: "", joinKey: "",
};
type Draft = typeof EMPTY;

function readDraft(): Draft {
  try {
    const saved = JSON.parse(store.get("session", DRAFT_KEY) ?? "{}") as Partial<Draft>;
    // Consent is always asked for again.
    return { ...EMPTY, ...saved, topics: Array.isArray(saved.topics) ? saved.topics : [], consent: false, ...earlyValues(EMPTY) };
  } catch {
    return { ...EMPTY, ...earlyValues(EMPTY) };
  }
}

const FROM_KEY = "lattic-from";

function readSource() {
  const q = new URLSearchParams(window.location.search);
  const pick = (k: string) => q.get(k) ?? undefined;
  let referrer: string | undefined;
  try {
    const host = document.referrer && new URL(document.referrer).host;
    if (host && host !== window.location.host) referrer = host;
  } catch {}
  return { link: teamLink(pick("from")) ?? teamLink(store.get("session", FROM_KEY)), utm_source: pick("utm_source"), utm_medium: pick("utm_medium"), utm_campaign: pick("utm_campaign"), referrer };
}

/** Rendered on the server as an empty form, then remounted once in the browser with any saved answers. */
export function WaitlistHero({ countries }: { countries: Country[] }) {
  const inBrowser = useSyncExternalStore(() => () => {}, () => true, () => false);
  return <Hero key={inBrowser ? "browser" : "server"} inBrowser={inBrowser} countries={countries} />;
}

function Hero({ countries, inBrowser }: { countries: Country[]; inBrowser: boolean }) {
  const [d, setD] = useState<Draft>(() => (inBrowser ? readDraft() : EMPTY));
  const [token, setToken] = useState<string | null>(() => (inBrowser ? store.get("local", STUDENT_KEY) : null));
  const [ref, setRef] = useState<string>(() => {
    if (!inBrowser) return "";
    const c = cleanCode(new URLSearchParams(window.location.search).get("ref") ?? "") || (store.get("local", REF_KEY) ?? "");
    return CODE_PATTERN.test(c) ? c : "";
  });
  const [inviter, setInviter] = useState<string | null>(null);
  const [errors, setErrors] = useState<Errors>({});
  const [busy, setBusy] = useState(false);
  const sending = useRef(false); // stops a double tap before the button has had time to change
  const [website, setWebsite] = useState("");
  const [showCode, setShowCode] = useState(Boolean(d.code));
  const [codeName, setCodeName] = useState<{ code: string; name: string | null } | null>(null);
  const [already, setAlready] = useState<{ email: string; emailed: boolean } | null>(null);
  const [fresh, setFresh] = useState(false); // joined during this visit
  const [finishing, setFinishing] = useState(false); // step 2 is saved, the next screen is on its way
  const formOne = useRef<HTMLFormElement>(null);
  useEarlySubmit(formOne, inBrowser);
  const card = useRef<HTMLDivElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);

  // Someone may open a team link, look around the site, then come back to join. Remember the link until they close the tab.
  useEffect(() => {
    const from = teamLink(new URLSearchParams(window.location.search).get("from"));
    if (from) store.set("session", FROM_KEY, from);
  }, []);

  const forget = () => {
    store.set("local", STUDENT_KEY, null);
    store.set("session", DRAFT_KEY, null);
    setToken(null);
    setD(EMPTY);
    setFresh(false);
    setFinishing(false);
    setErrors({});
  };
  const { student, state } = useStudent(token, forget);
  // Right after a save, the form stays in place (still "Saving…") until the next screen is ready, so nothing flickers.
  const view = already ? "already" : !token || (fresh && !student) ? "one" : !student ? "loading" : student.complete ? "done" : "two";
  const waiting = busy || Boolean(token && !student) || (finishing && !student?.complete);

  // From now on, the button at the top of every page says "My page".
  useEffect(() => {
    if (view === "done" && token) store.set("local", DONE_KEY, token);
  }, [view, token]);

  // Who sent them? An old or broken code is dropped without a word, and the normal page shows.
  useEffect(() => {
    if (!ref) return;
    let stop = false;
    void send(`/api/referral/${ref}`).then((r) => {
      if (stop || !r.ok) return;
      store.set("local", REF_KEY, r.name ? ref : null);
      if (r.name) setInviter(r.name);
      else setRef("");
    });
    return () => {
      stop = true;
    };
  }, [ref]);

  // A typed code: say whose it is before they submit.
  const typed = cleanCode(d.code);
  useEffect(() => {
    if (!showCode || typed.length !== 6) return;
    let stop = false;
    const t = window.setTimeout(() => void send(`/api/referral/${typed}`).then((r) => !stop && r.ok && setCodeName({ code: typed, name: r.name ?? null })), 300);
    return () => {
      stop = true;
      window.clearTimeout(t);
    };
  }, [typed, showCode]);

  useEffect(() => {
    if (inBrowser && view !== "done") store.set("session", DRAFT_KEY, JSON.stringify({ ...d, consent: false }));
  }, [d, inBrowser, view]);

  // Each new step rises in, comes into view, and takes focus so keyboards and screen readers follow along.
  const lastView = useRef(view);
  useEffect(() => {
    const from = lastView.current;
    lastView.current = view;
    if (from === view || view === "loading") return;
    if (!prefersReducedMotion()) {
      gsap.from(card.current!.querySelectorAll("[data-rise]"), { y: 22, opacity: 0, duration: 0.7, ease: "expo.out", stagger: 0.05, clearProps: "all" });
    }
    if (from === "loading" && !fresh) return;
    const top = card.current!.getBoundingClientRect().top;
    if (top < 80 || top > window.innerHeight * 0.45) window.scrollBy({ top: top - 90, behavior: prefersReducedMotion() ? "auto" : "smooth" });
    heading.current?.focus({ preventScroll: true });
  }, [view, fresh]);

  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => {
    setD((o) => ({ ...o, [k]: v }));
    setErrors((e) => (e[k] || e.form ? Object.fromEntries(Object.entries(e).filter(([x]) => x !== k && x !== "form")) : e));
  };
  const text = (k: "name" | "email" | "gradeOther" | "city" | "school" | "question" | "phone" | "heardOther" | "code") => ({
    id: k,
    name: k,
    value: d[k],
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => set(k, e.target.value),
    className: control,
    ...invalid(errors[k], k),
  });

  const showErrors = (errs: Errors) => {
    setErrors(errs);
    const order = ["name", "email", "grade", "gradeOther", "consent", "city", "school", "topics", "question", "phone", "heardFrom", "heardOther", "code"];
    const first = order.find((k) => errs[k]);
    requestAnimationFrame(() => (first ? document.getElementById(first) : card.current?.querySelector<HTMLElement>("[role=alert]"))?.focus());
  };

  const submitOne = async (e: React.FormEvent) => {
    e.preventDefault();
    if (sending.current) return;
    const parsed = stepOneSchema.safeParse(d);
    if (!parsed.success) return showErrors(fieldErrors(parsed.error));
    const joinKey = d.joinKey || randomKey();
    if (!d.joinKey) setD((o) => ({ ...o, joinKey }));
    sending.current = true;
    setBusy(true);
    setErrors({});
    const r = await send("/api/waitlist", "POST", { ...parsed.data, website, code: ref, source: readSource(), joinKey });
    sending.current = false;
    setBusy(false);
    if (r.already) return setAlready({ email: parsed.data.email, emailed: Boolean(r.emailed) });
    if (!r.ok || !r.token) return showErrors(r.errors ?? OFFLINE.errors!);
    store.set("local", STUDENT_KEY, r.token);
    setFresh(true);
    setToken(r.token);
  };

  const submitTwo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (sending.current || !token) return;
    const data = { ...d, heardFrom: student?.invitedBy ? "Friend" : d.heardFrom, code: student?.invitedBy ? "" : typed };
    const parsed = stepTwoSchema.safeParse(data);
    if (!parsed.success) return showErrors(fieldErrors(parsed.error));
    sending.current = true;
    setBusy(true);
    setErrors({});
    const r = await send(`/api/waitlist/${token}`, "PATCH", parsed.data);
    sending.current = false;
    setBusy(false);
    if (r.missing) return forget();
    if (!r.ok) {
      if (r.errors?.code) setShowCode(true);
      return showErrors(r.errors ?? OFFLINE.errors!);
    }
    setFresh(true);
    setFinishing(true);
    store.set("session", DRAFT_KEY, null);
    store.set("local", REF_KEY, null);
    window.dispatchEvent(new Event("lattic:refresh"));
  };

  const hint = suggestEmail(d.email);
  const toggle = (t: string) => {
    if (d.topics.includes(t)) return set("topics", d.topics.filter((x) => x !== t));
    if (d.topics.length >= MAX_TOPICS) return setErrors((e) => ({ ...e, topics: `You can pick up to ${MAX_TOPICS}. Remove one first.` }));
    set("topics", [...d.topics, t]);
  };

  return (
    <header className="relative pt-8 pb-16 md:pt-14 md:pb-24">
      <HeroLight intensity={0.85} />
      <Container className="relative grid items-start gap-10 md:grid-cols-[1fr_1.05fr] md:gap-14 lg:gap-20">
        <div className="md:sticky md:top-28">
          {inviter && view === "one" && (
            <p className="mb-5 inline-flex items-center gap-2.5 rounded-full border border-apricot/35 bg-apricot/[0.08] py-2 pr-4 pl-3.5 text-[0.95rem] leading-none font-medium text-apricot">
              <Dot tone="apricot" className="size-2" />
              {inviter} invited you
            </p>
          )}
          <h1 className="font-display max-w-[15ch] text-[clamp(2.5rem,5.4vw,4.4rem)] leading-[1.02] font-normal tracking-[-0.015em]">
            Got a question you can&apos;t stop thinking about?
          </h1>
          <p className="mt-5 max-w-[42ch] text-[1.12rem] text-[#cfd0d4]">
            Turn it into real research in 8 weeks, with a mentor. No lab, no experience needed.
          </p>
          <ul className="mt-6 grid gap-3 text-soft">
            {[
              ["apricot", "For students in Grades 8 to 12, fully online"],
              ["sand", "First cohort starts April 2027, completely free"],
              ["mint", "Limited seats, and the waitlist applies before the public"],
            ].map(([tone, t]) => (
              <li key={t} className="grid grid-cols-[12px_1fr] items-baseline gap-3.5">
                <Dot tone={tone as "apricot"} />
                {t}
              </li>
            ))}
          </ul>
          {view === "one" && (
            <a href="#join" className="mt-7 inline-flex w-full items-center justify-center rounded-xl bg-apricot px-6 py-4 leading-none font-semibold text-ink transition-colors hover:bg-[#ffc3a3] md:hidden">
              Join the waitlist
            </a>
          )}
          <div className="mt-8 hidden border-t border-line pt-6 md:block">
            <Outcomes />
          </div>
        </div>

        <div id="join" ref={card} className="min-w-0 scroll-mt-24 rounded-[24px] border border-line bg-surface p-5 shadow-[0_40px_80px_-50px_rgba(0,0,0,.9)] min-[400px]:p-6 md:p-9">
          {(view === "one" || view === "two") && (
            <div className="mb-6 flex items-center gap-3" aria-hidden="true">
              <span className="h-1.5 flex-1 rounded-full bg-apricot" />
              <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-line">
                <span className={cn("block h-full origin-left rounded-full bg-apricot transition-transform duration-700", view === "two" ? "scale-x-100" : "scale-x-0")} />
              </span>
            </div>
          )}

          {view === "one" && (
            <form ref={formOne} data-early="" noValidate onSubmit={submitOne} aria-labelledby="step-title">
              <Honeypot value={website} onChange={setWebsite} />
              <h2 id="step-title" ref={heading} tabIndex={-1} className="font-display text-[1.9rem] leading-tight font-medium outline-none">Join the waitlist</h2>
              <p className="mt-1.5 mb-6 text-mute">Two short steps. No account needed.</p>
              <FormAlert>{errors.form}</FormAlert>
              <Field id="name" label="Full name" error={errors.name}>
                <input autoComplete="name" autoCapitalize="words" maxLength={90} {...text("name")} />
              </Field>
              <Field id="email" label="Email" error={errors.email}>
                <input type="email" inputMode="email" autoComplete="email" autoCapitalize="none" spellCheck={false} {...text("email")} />
                {hint && (
                  <p className="text-[0.9rem] text-soft">
                    Did you mean <button type="button" className={quietLink} onClick={() => set("email", hint)}>{hint}</button>?
                  </p>
                )}
              </Field>
              <Field id="grade" label="Current grade" error={errors.grade}>
                <Select id="grade" error={errors.grade} value={d.grade} onChange={(e) => set("grade", e.target.value)}>
                  <option value="" disabled>Choose one</option>
                  {GRADES.map((g) => <option key={g} value={g}>{gradeLabel(g)}</option>)}
                </Select>
              </Field>
              {d.grade === "Other" && (
                <Field id="gradeOther" label="Tell us your grade or year" error={errors.gradeOther}>
                  <input maxLength={60} placeholder="For example: a gap year" {...text("gradeOther")} />
                </Field>
              )}
              <div className="mt-1 mb-4">
                <div className="flex items-start gap-3 text-[0.95rem] text-soft">
                  <input id="consent" name="consent" type="checkbox" checked={d.consent} onChange={(e) => set("consent", e.target.checked)} aria-labelledby="consent-text" className="mt-1 size-[19px] shrink-0 accent-apricot" {...invalid(errors.consent, "consent")} />
                  <span id="consent-text">
                    <label htmlFor="consent">I agree to the </label>
                    <Link href="/privacy" target="_blank" className={quietLink}>Privacy Policy</Link> and <Link href="/terms" target="_blank" className={quietLink}>Terms</Link>
                    <label htmlFor="consent">. If I&apos;m under 18, I&apos;ve asked my parent or guardian.</label>
                  </span>
                </div>
                <div className="mt-1 ml-[31px]"><ErrorText id="consent">{errors.consent}</ErrorText></div>
              </div>
              <Submit busy={waiting}>Join the waitlist</Submit>
            </form>
          )}

          {view === "two" && student && (
            <form noValidate onSubmit={submitTwo} aria-labelledby="step-title">
              <h2 data-rise id="step-title" ref={heading} tabIndex={-1} className="font-display text-[1.9rem] leading-tight font-medium break-words outline-none">
                {fresh ? `Saved, ${student.name}. One last step.` : `Welcome back, ${student.name}. One last step.`}
              </h2>
              <p data-rise className="mt-1.5 mb-6 text-mute">You&apos;re on the list. This helps us get to know you.</p>
              <FormAlert>{errors.form}</FormAlert>
              <div data-rise>
                <Row>
                  <Field id="city" label="City or town" error={errors.city}>
                    <input autoComplete="address-level2" maxLength={80} {...text("city")} />
                  </Field>
                  <Field id="school" label="School" error={errors.school}>
                    <input autoComplete="off" maxLength={120} {...text("school")} />
                  </Field>
                </Row>
              </div>
              <fieldset data-rise className="mb-5">
                <legend className="mb-2.5 text-[0.92rem] font-medium text-soft">What are you into? <span className="font-normal text-mute">Pick up to {MAX_TOPICS}</span></legend>
                <div id="topics" tabIndex={-1} className="flex flex-wrap gap-2 outline-none" aria-describedby={errors.topics ? "topics-error" : undefined}>
                  {TOPICS.map((t) => {
                    const on = d.topics.includes(t);
                    return (
                      <button key={t} type="button" aria-pressed={on} onClick={() => toggle(t)} className={cn("rounded-full border px-3.5 py-2.5 text-[0.92rem] leading-none transition-colors", on ? "border-sand bg-sand font-medium text-ink" : "border-line bg-ink text-soft hover:border-mute")}>
                        {topicLabel(t)}
                      </button>
                    );
                  })}
                </div>
                <div className="mt-2" aria-live="polite"><ErrorText id="topics">{errors.topics}</ErrorText></div>
              </fieldset>
              <div data-rise>
                <Field id="question" label="One question you've always wondered about" optional error={errors.question}>
                  <input maxLength={300} placeholder="Why do songs get stuck in my head?" {...text("question")} />
                </Field>
                <Field id="phone" label="Mobile number" optional error={errors.phone}>
                  <div className="flex gap-2">
                    <CountryPicker countries={countries} value={d.phoneCountry} onChange={(iso) => set("phoneCountry", iso)} />
                    <input type="tel" inputMode="tel" autoComplete="tel-national" maxLength={24} {...text("phone")} className={cn(control, "min-w-0")} />
                  </div>
                </Field>
              </div>
              {student.invitedBy ? (
                <p data-rise className="mb-4 flex items-center gap-2.5 text-[0.95rem] text-apricot"><Dot tone="apricot" className="size-2" />Invited by {student.invitedBy}</p>
              ) : (
                <div data-rise>
                  <Field id="heardFrom" label="How did you hear about us?" error={errors.heardFrom}>
                    <Select id="heardFrom" error={errors.heardFrom} value={d.heardFrom} onChange={(e) => set("heardFrom", e.target.value)}>
                      <option value="" disabled>Choose one</option>
                      {HEARD_FROM.map((h) => <option key={h}>{h}</option>)}
                    </Select>
                  </Field>
                  {d.heardFrom === "Other" && (
                    <Field id="heardOther" label="Where was that?" error={errors.heardOther}>
                      <input maxLength={80} {...text("heardOther")} />
                    </Field>
                  )}
                  {showCode ? (
                    <Field id="code" label="Invite code" optional error={errors.code}>
                      <input maxLength={12} autoComplete="off" autoCapitalize="characters" spellCheck={false} {...text("code")} className={cn(control, "uppercase tabular-nums")} />
                      {!errors.code && codeName?.code === typed && (
                        <p aria-live="polite" className={cn("text-[0.9rem]", codeName.name ? "text-mint" : "text-mute")}>{codeName.name ? `Invited by ${codeName.name}` : "We can't find that code. You can still join without it."}</p>
                      )}
                    </Field>
                  ) : (
                    <button type="button" onClick={() => setShowCode(true)} className={cn(quietLink, "mb-4 text-[0.95rem]")}>Have an invite code?</button>
                  )}
                </div>
              )}
              <Submit busy={waiting}>Finish</Submit>
            </form>
          )}

          {view === "done" && student && token && (
            <StatusCard student={student} token={token} headingRef={heading} title={fresh ? `You're in early, ${student.name}.` : `Welcome back, ${student.name}.`}>
              <p className="flex flex-wrap gap-x-5 gap-y-2">
                <PageLink token={token} />
                <button type="button" className={quietLink} onClick={forget}>Not {student.name}?</button>
              </p>
            </StatusCard>
          )}

          {view === "already" && already && (
            <div>
              <h2 data-rise ref={heading} tabIndex={-1} className="font-display text-[2rem] leading-tight font-medium outline-none">You&apos;re already on the list.</h2>
              <p data-rise className="mt-3 text-soft">
                <strong className="font-semibold break-all text-paper">{already.email}</strong> has a place, so there&apos;s no need to join twice.{" "}
                {already.emailed ? "We've emailed your page link again. Check spam too." : <>Lost your page link? Write to <a className={quietLink} href="mailto:research.lattic@gmail.com">research.lattic@gmail.com</a>.</>}
              </p>
              <button data-rise type="button" className={cn(quietLink, "mt-6")} onClick={() => setAlready(null)}>Use a different email</button>
            </div>
          )}

          {view === "loading" && (
            <div className="grid min-h-[320px] place-content-center gap-3 text-center text-mute" role="status">
              {state === "offline" ? (
                <>
                  <p>We can&apos;t reach your page right now. We&apos;ll keep trying.</p>
                  <button type="button" className={quietLink} onClick={forget}>Start a new form</button>
                </>
              ) : (
                <p>Finding your place…</p>
              )}
            </div>
          )}
        </div>

        <div className="border-t border-line pt-6 md:hidden">
          <Outcomes />
        </div>
      </Container>
    </header>
  );
}

function Outcomes() {
  return (
    <>
      <p className="font-medium text-paper">What you finish with</p>
      <ul className="mt-3 flex flex-wrap gap-2">
        {["A locked question", "A real dataset", "Figures", "A written draft", "A 5-minute talk"].map((o) => (
          <li key={o} className="rounded-full border border-line bg-surface px-3.5 py-2 text-[0.92rem] leading-none text-soft">{o}</li>
        ))}
      </ul>
    </>
  );
}
