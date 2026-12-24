"use client";

import Link from "next/link";
import { useRef, useState, useSyncExternalStore } from "react";
import { CircleCheck } from "lucide-react";
import { COMMIT_TEXT, DEGREE_STAGES, fieldErrors, HOURS, mentorSchema } from "@/lib/join-schema";
import { control, ErrorText, Field, FormAlert, Honeypot, invalid, Row, Select, Submit } from "@/components/form-fields";
import { earlyValues, useEarlySubmit } from "@/lib/early";
import { cn } from "@/lib/utils";
import { send, type Errors } from "./waitlist/client";

const EMPTY = { name: "", email: "", institution: "", degree: "", field: "", hours: "1", profileUrl: "", why: "", commit: false };

/** Rendered on the server as an empty form, then remounted once in the browser with anything typed while it was loading. */
export function MentorForm() {
  const inBrowser = useSyncExternalStore(() => () => {}, () => true, () => false);
  return <MentorFields key={inBrowser ? "browser" : "server"} inBrowser={inBrowser} />;
}

function MentorFields({ inBrowser }: { inBrowser: boolean }) {
  const [d, setD] = useState(() => (inBrowser ? { ...EMPTY, ...earlyValues(EMPTY) } : EMPTY));
  const [website, setWebsite] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState("");
  const form = useRef<HTMLFormElement>(null);
  const sending = useRef(false);
  useEarlySubmit(form, inBrowser);

  const set = (k: keyof typeof EMPTY, v: string | boolean) => {
    setD((o) => ({ ...o, [k]: v }));
    setErrors((e) => Object.fromEntries(Object.entries(e).filter(([x]) => x !== k && x !== "form")));
  };
  const text = (k: "name" | "email" | "institution" | "field" | "profileUrl") => ({ id: k, name: k, value: d[k], onChange: (e: React.ChangeEvent<HTMLInputElement>) => set(k, e.target.value), className: control, ...invalid(errors[k], k) });
  const show = (errs: Errors) => {
    setErrors(errs);
    const first = Object.keys(EMPTY).find((k) => errs[k]);
    if (first) requestAnimationFrame(() => form.current?.querySelector<HTMLElement>(`#${first}`)?.focus());
  };
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (sending.current) return;
    const parsed = mentorSchema.safeParse(d);
    if (!parsed.success) return show(fieldErrors(parsed.error));
    sending.current = true;
    setBusy(true);
    const r = await send("/api/join", "POST", { ...parsed.data, website });
    sending.current = false;
    setBusy(false);
    if (!r.ok) return show(r.errors ?? { form: "That didn't save. Please try again." });
    setDone(parsed.data.email);
  };

  return (
    <div className="rounded-[20px] border border-line bg-surface p-6 md:p-9">
      {done ? (
        <div role="status" className="py-4">
          <CircleCheck className="text-mint" size={36} strokeWidth={1.8} aria-hidden="true" />
          <h2 className="font-display mt-4 text-[2rem] leading-tight font-medium">Application received.</h2>
          <p className="mt-3 max-w-[48ch] text-soft">Thanks for offering your time. A real person will read it, and we&apos;ll write to <strong className="font-semibold break-words text-paper">{done}</strong>. We&apos;ve sent a confirmation there too. Can&apos;t see it? Check spam.</p>
        </div>
      ) : (
        <form ref={form} data-early="" noValidate onSubmit={submit}>
          <Honeypot value={website} onChange={setWebsite} />
          <FormAlert>{errors.form}</FormAlert>
          <Row>
            <Field id="name" label="Full name" error={errors.name}><input autoComplete="name" {...text("name")} /></Field>
            <Field id="email" label="Email address" error={errors.email}><input type="email" autoComplete="email" {...text("email")} /></Field>
          </Row>
          <Field id="institution" label="University or institution" error={errors.institution}><input autoComplete="organization" {...text("institution")} /></Field>
          <Row>
            <Field id="degree" label="Current degree stage" error={errors.degree}>
              <Select id="degree" error={errors.degree} value={d.degree} onChange={(e) => set("degree", e.target.value)}>
                <option value="" disabled>Choose one</option>
                {DEGREE_STAGES.map((x) => <option key={x}>{x}</option>)}
              </Select>
            </Field>
            <Field id="field" label="Primary research field" error={errors.field}><input {...text("field")} /></Field>
          </Row>
          <Row>
            <Field id="hours" label="Hours per week available" error={errors.hours}>
              <Select id="hours" error={errors.hours} value={d.hours} onChange={(e) => set("hours", e.target.value)}>{HOURS.map((h) => <option key={h}>{h}</option>)}</Select>
            </Field>
            <Field id="profileUrl" label="LinkedIn or profile link" optional error={errors.profileUrl}><input type="url" placeholder="https://" {...text("profileUrl")} /></Field>
          </Row>
          <Field id="why" label="Why do you want to mentor high school students?" error={errors.why}>
            <textarea id="why" name="why" rows={4} maxLength={2000} value={d.why} onChange={(e) => set("why", e.target.value)} className={cn(control, "resize-y")} {...invalid(errors.why, "why")} />
          </Field>
          <div className="mb-4">
            <label className="flex items-start gap-3 text-[0.95rem] text-soft">
              <input id="commit" type="checkbox" checked={d.commit} onChange={(e) => set("commit", e.target.checked)} className="mt-1 size-[19px] shrink-0 accent-apricot" {...invalid(errors.commit, "commit")} />
              {COMMIT_TEXT}
            </label>
            <div className="mt-1 ml-[31px]"><ErrorText id="commit">{errors.commit}</ErrorText></div>
          </div>
          <Submit busy={busy} busyLabel="Sending…">Submit mentor application</Submit>
          <p className="mt-4 text-[0.9rem] text-mute">We use this only to review your application. See our <Link className="underline underline-offset-4" href="/privacy">Privacy Policy</Link>.</p>
        </form>
      )}
    </div>
  );
}
