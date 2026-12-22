"use client";

import { useRef, useState } from "react";
import { CircleCheck } from "lucide-react";
import {
  DEGREE_STAGES,
  GRADES,
  HOURS,
  STREAMS,
  fieldErrors,
  mentorSchema,
  studentSchema,
} from "@/lib/join-schema";
import { cn } from "@/lib/utils";

type Tab = "student" | "mentor";
type Errors = Record<string, string>;

const control =
  "w-full rounded-[10px] border border-line bg-ink px-[0.95rem] py-[0.85rem] text-paper placeholder:text-mute focus:border-apricot focus:shadow-[0_0_0_3px_rgba(255,176,136,.18)] focus:outline-none aria-[invalid=true]:border-[#ff8a8a]";

export function JoinForm({ initialTab, defaults }: { initialTab: Tab; defaults: { email?: string; grade?: string } }) {
  const [tab, setTab] = useState<Tab>(initialTab);
  const [errors, setErrors] = useState<Errors>({});
  const [under18, setUnder18] = useState(false);
  const [status, setStatus] = useState<"idle" | "sending" | "done">("idle");
  const [doneEmail, setDoneEmail] = useState("");
  const formRef = useRef<HTMLFormElement>(null);

  function switchTab(next: Tab) {
    setTab(next);
    setErrors({});
    setStatus("idle");
    const url = new URL(window.location.href);
    if (next === "mentor") url.searchParams.set("tab", "mentor");
    else url.searchParams.delete("tab");
    window.history.replaceState(null, "", url);
  }

  function collect(form: HTMLFormElement) {
    const fd = new FormData(form);
    const s = (k: string) => String(fd.get(k) ?? "");
    if (tab === "student") {
      return {
        type: "student" as const,
        website: s("website"),
        name: s("name"),
        email: s("email"),
        grade: s("grade"),
        city: s("city"),
        school: s("school"),
        stream: s("stream"),
        under18: fd.get("under18") === "on",
        parentEmail: s("parentEmail"),
        confirm: fd.get("confirm") === "on",
      };
    }
    return {
      type: "mentor" as const,
      website: s("website"),
      name: s("name"),
      email: s("email"),
      institution: s("institution"),
      degree: s("degree"),
      field: s("field"),
      hours: s("hours"),
      profileUrl: s("profileUrl"),
      why: s("why"),
      commit: fd.get("commit") === "on",
    };
  }

  function focusFirstError(errs: Errors) {
    const first = Object.keys(errs)[0];
    if (!first) return;
    const el = formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`);
    el?.focus();
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = collect(e.currentTarget);
    const parsed = (tab === "student" ? studentSchema : mentorSchema).safeParse(data);
    if (!parsed.success) {
      const errs = fieldErrors(parsed.error);
      setErrors(errs);
      focusFirstError(errs);
      return;
    }
    setErrors({});
    setStatus("sending");
    try {
      const res = await fetch("/api/join", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const json = (await res.json()) as { ok: boolean; errors?: Errors };
      if (!json.ok) {
        setErrors(json.errors ?? { form: "Something went wrong. Check the form and try again." });
        focusFirstError(json.errors ?? {});
        setStatus("idle");
        return;
      }
      setDoneEmail(data.email);
      setStatus("done");
    } catch {
      setErrors({ form: "Your details weren't sent because the connection failed. Check your internet and try again." });
      setStatus("idle");
    }
  }

  return (
    <div>
      <div role="tablist" aria-label="Application type" className="mb-4 grid w-full grid-cols-2 rounded-xl border border-line bg-surface p-1 sm:inline-grid sm:w-auto">
        {(
          [
            ["student", "Student waitlist"],
            ["mentor", "Mentor application"],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={tab === id}
            aria-controls="join-panel"
            onClick={() => switchTab(id)}
            className={cn(
              "rounded-[9px] px-3 py-3 text-[0.92rem] leading-none font-medium whitespace-nowrap sm:px-[1.15rem] sm:text-[0.95rem]",
              tab === id ? "bg-surface-2 text-paper shadow-[inset_0_0_0_1px_var(--color-line)]" : "text-mute hover:text-paper",
            )}
          >
            {label}
          </button>
        ))}
      </div>

      <div id="join-panel" role="tabpanel" className="rounded-[20px] border border-line bg-surface p-6 md:p-9">
        {status === "done" ? (
          <Success tab={tab} email={doneEmail} onAnother={() => setStatus("idle")} />
        ) : (
          <form ref={formRef} key={tab} noValidate onSubmit={onSubmit}>
            {/* Honeypot */}
            <div className="absolute -left-[9999px]" aria-hidden="true">
              <label htmlFor="website">Leave blank</label>
              <input id="website" name="website" tabIndex={-1} autoComplete="off" />
            </div>

            {errors.form && (
              <p role="alert" className="mb-5 rounded-[10px] border border-[#ff8a8a]/40 bg-[#ff8a8a]/10 px-4 py-3 text-[#ffd0d0]">
                {errors.form}
              </p>
            )}

            {tab === "student" ? (
              <>
                <Row>
                  <Field id="name" label="Full name" error={errors.name}>
                    <input id="name" name="name" autoComplete="name" className={control} {...invalid(errors.name, "name")} />
                  </Field>
                  <Field id="email" label="Student email" error={errors.email}>
                    <input id="email" name="email" type="email" autoComplete="email" defaultValue={defaults.email} className={control} {...invalid(errors.email, "email")} />
                  </Field>
                </Row>
                <Row>
                  <Field id="grade" label="Current grade" error={errors.grade}>
                    <Select id="grade" name="grade" defaultValue={defaults.grade && (GRADES as readonly string[]).includes(defaults.grade) ? defaults.grade : "10"} error={errors.grade}>
                      {GRADES.map((g) => (
                        <option key={g} value={g}>Grade {g}</option>
                      ))}
                    </Select>
                  </Field>
                  <Field id="city" label="City or town" error={errors.city}>
                    <input id="city" name="city" autoComplete="address-level2" className={control} {...invalid(errors.city, "city")} />
                  </Field>
                </Row>
                <Row>
                  <Field id="school" label="School name (optional)" error={errors.school}>
                    <input id="school" name="school" autoComplete="organization" className={control} />
                  </Field>
                  <Field id="stream" label="Stream" error={errors.stream}>
                    <Select id="stream" name="stream" defaultValue="" error={errors.stream}>
                      <option value="" disabled>Choose one</option>
                      {STREAMS.map((s) => (
                        <option key={s}>{s}</option>
                      ))}
                    </Select>
                  </Field>
                </Row>

                <Check name="under18" checked={under18} onChange={setUnder18}>
                  I am under 18 years old
                </Check>
                <p className="-mt-1 mb-4 ml-[29px] text-[0.88rem] text-mute">
                  Because Lattic works with students in Grades 9 to 12, a parent or guardian must know about and agree to your
                  participation if you are under 18.
                </p>
                <Field
                  id="parentEmail"
                  label={under18 ? "Parent or guardian email" : "Parent or guardian email (required if you're under 18)"}
                  error={errors.parentEmail}
                >
                  <input id="parentEmail" name="parentEmail" type="email" autoComplete="off" className={control} {...invalid(errors.parentEmail, "parentEmail")} />
                </Field>
                <Check name="confirm" error={errors.confirm}>
                  I confirm that the details above are accurate and, if under 18, my parent or guardian agrees to this waitlist
                  entry.
                </Check>
                <Submit sending={status === "sending"} label="Join the student waitlist" />
              </>
            ) : (
              <>
                <Row>
                  <Field id="name" label="Full name" error={errors.name}>
                    <input id="name" name="name" autoComplete="name" className={control} {...invalid(errors.name, "name")} />
                  </Field>
                  <Field id="email" label="Email address" error={errors.email}>
                    <input id="email" name="email" type="email" autoComplete="email" className={control} {...invalid(errors.email, "email")} />
                  </Field>
                </Row>
                <Field id="institution" label="University or institution" error={errors.institution}>
                  <input id="institution" name="institution" autoComplete="organization" className={control} {...invalid(errors.institution, "institution")} />
                </Field>
                <Row>
                  <Field id="degree" label="Current degree stage" error={errors.degree}>
                    <Select id="degree" name="degree" defaultValue="" error={errors.degree}>
                      <option value="" disabled>Choose one</option>
                      {DEGREE_STAGES.map((d) => (
                        <option key={d}>{d}</option>
                      ))}
                    </Select>
                  </Field>
                  <Field id="field" label="Primary research field" error={errors.field}>
                    <input id="field" name="field" className={control} {...invalid(errors.field, "field")} />
                  </Field>
                </Row>
                <Row>
                  <Field id="hours" label="Hours per week available" error={errors.hours}>
                    <Select id="hours" name="hours" defaultValue="1" error={errors.hours}>
                      {HOURS.map((h) => (
                        <option key={h}>{h}</option>
                      ))}
                    </Select>
                  </Field>
                  <Field id="profileUrl" label="LinkedIn or academic profile URL (optional)" error={errors.profileUrl}>
                    <input id="profileUrl" name="profileUrl" type="url" placeholder="https://" className={control} {...invalid(errors.profileUrl, "profileUrl")} />
                  </Field>
                </Row>
                <Field id="why" label="Why do you want to mentor high school students?" error={errors.why}>
                  <textarea id="why" name="why" rows={4} className={cn(control, "resize-y")} {...invalid(errors.why, "why")} />
                </Field>
                <Check name="commit" error={errors.commit}>
                  I confirm I can give 1 to 1.5 hours a week during the 8-week cohort.
                </Check>
                <Submit sending={status === "sending"} label="Submit mentor application" />
              </>
            )}
          </form>
        )}
      </div>
    </div>
  );
}

function invalid(error: string | undefined, id: string) {
  return { "aria-invalid": error ? true : undefined, "aria-describedby": error ? `${id}-error` : undefined };
}

function Row({ children }: { children: React.ReactNode }) {
  return <div className="grid gap-x-4 sm:grid-cols-2">{children}</div>;
}

function Field({ id, label, error, children }: { id: string; label: string; error?: string; children: React.ReactNode }) {
  return (
    <div className="mb-4 flex flex-col gap-[7px]">
      <label htmlFor={id} className="text-[0.92rem] font-medium text-soft">
        {label}
      </label>
      {children}
      {error && (
        <p id={`${id}-error`} className="text-[0.88rem] text-[#ff9f9f]">
          {error}
        </p>
      )}
    </div>
  );
}

function Select({ id, name, defaultValue, error, children }: { id: string; name: string; defaultValue?: string; error?: string; children: React.ReactNode }) {
  return (
    <select
      id={id}
      name={name}
      defaultValue={defaultValue}
      className={cn(
        control,
        "appearance-none bg-[length:5px_5px,5px_5px] bg-[position:calc(100%-18px)_52%,calc(100%-13px)_52%] bg-no-repeat",
        "bg-[image:linear-gradient(45deg,transparent_50%,#a4a7af_50%),linear-gradient(135deg,#a4a7af_50%,transparent_50%)]",
      )}
      {...invalid(error, id)}
    >
      {children}
    </select>
  );
}

function Check({
  name,
  error,
  checked,
  onChange,
  children,
}: {
  name: string;
  error?: string;
  checked?: boolean;
  onChange?: (v: boolean) => void;
  children: React.ReactNode;
}) {
  return (
    <div className="mb-3">
      <label className="flex items-start gap-3 text-[0.95rem] text-soft">
        <input
          type="checkbox"
          name={name}
          {...(onChange ? { checked, onChange: (e: React.ChangeEvent<HTMLInputElement>) => onChange(e.target.checked) } : {})}
          className="mt-1 size-[17px] shrink-0 accent-apricot"
          {...invalid(error, name)}
        />
        <span>{children}</span>
      </label>
      {error && (
        <p id={`${name}-error`} className="mt-1 ml-[29px] text-[0.88rem] text-[#ff9f9f]">
          {error}
        </p>
      )}
    </div>
  );
}

function Submit({ sending, label }: { sending: boolean; label: string }) {
  return (
    <button
      type="submit"
      disabled={sending}
      className="mt-3 w-full rounded-xl bg-apricot px-6 py-4 font-semibold text-ink transition-colors hover:bg-[#ffc3a3] disabled:opacity-60"
    >
      {sending ? "Sending…" : label}
    </button>
  );
}

function Success({ tab, email, onAnother }: { tab: Tab; email: string; onAnother: () => void }) {
  return (
    <div role="status" className="py-4">
      <CircleCheck className="text-mint" size={36} strokeWidth={1.8} aria-hidden="true" />
      <h2 className="font-display mt-4 text-[2rem] leading-tight font-medium">
        {tab === "student" ? "You're on the waitlist." : "Application received."}
      </h2>
      <p className="mt-3 max-w-[48ch] text-soft">
        {tab === "student"
          ? `We'll write to ${email} when applications open in January.`
          : `Thanks for offering your time. We'll reply to ${email} before the April 2027 cohort.`}
      </p>
      <button type="button" onClick={onAnother} className="mt-6 text-apricot underline decoration-apricot/40 underline-offset-4 hover:decoration-apricot">
        {tab === "student" ? "Add another student" : "Submit another application"}
      </button>
    </div>
  );
}
