"use client";

import Link from "next/link";
import { useRef, useState, useSyncExternalStore } from "react";
import { CircleCheck } from "lucide-react";
import { contactSchema, WHO } from "@/lib/contact-schema";
import { fieldErrors } from "@/lib/join-schema";
import { control, Field, FormAlert, Honeypot, invalid, Row, Select, Submit } from "@/components/form-fields";
import { earlyValues, useEarlySubmit } from "@/lib/early";
import { cn } from "@/lib/utils";
import { send, type Errors } from "./waitlist/client";

const EMPTY = { name: "", email: "", who: "", message: "" };
type Key = keyof typeof EMPTY;

/** Remounted once in the browser with anything typed while the page was loading, like the other forms. */
export function ContactForm() {
  const inBrowser = useSyncExternalStore(() => () => {}, () => true, () => false);
  return <ContactFields key={inBrowser ? "browser" : "server"} inBrowser={inBrowser} />;
}

function ContactFields({ inBrowser }: { inBrowser: boolean }) {
  const [d, setD] = useState(() => (inBrowser ? { ...EMPTY, ...earlyValues(EMPTY) } : EMPTY));
  const [website, setWebsite] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState("");
  const form = useRef<HTMLFormElement>(null);
  const sending = useRef(false);
  useEarlySubmit(form, inBrowser);

  const set = (k: Key, v: string) => {
    setD((o) => ({ ...o, [k]: v }));
    setErrors((e) => Object.fromEntries(Object.entries(e).filter(([x]) => x !== k && x !== "form")));
  };
  const show = (errs: Errors) => {
    setErrors(errs);
    const first = Object.keys(EMPTY).find((k) => errs[k]);
    if (first) requestAnimationFrame(() => form.current?.querySelector<HTMLElement>(`#${first}`)?.focus());
  };
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (sending.current) return;
    const parsed = contactSchema.safeParse(d);
    if (!parsed.success) return show(fieldErrors(parsed.error));
    sending.current = true;
    setBusy(true);
    const r = await send("/api/contact", "POST", { ...parsed.data, website });
    sending.current = false;
    setBusy(false);
    if (!r.ok) return show(r.errors ?? { form: "That didn't send. Please try again." });
    setDone(parsed.data.email);
  };

  return (
    <div className="rounded-[20px] border border-line bg-surface p-6 md:p-9">
      {done ? (
        <div role="status" className="py-4">
          <CircleCheck className="text-mint" size={36} strokeWidth={1.8} aria-hidden="true" />
          <h2 className="font-display mt-4 text-[2rem] leading-tight font-medium">Message sent.</h2>
          <p className="mt-3 max-w-[48ch] text-soft">Thanks for writing. We&apos;ll reply to <strong className="font-semibold break-words text-paper">{done}</strong>.</p>
          <button type="button" onClick={() => { setD({ ...EMPTY, name: d.name, email: d.email, who: d.who }); setDone(""); }} className="mt-6 py-1 text-apricot underline decoration-apricot/40 underline-offset-4 hover:decoration-apricot">Send another message</button>
        </div>
      ) : (
        <form ref={form} data-early="" noValidate onSubmit={submit}>
          <Honeypot value={website} onChange={setWebsite} />
          <FormAlert>{errors.form}</FormAlert>
          <Row>
            <Field id="name" label="Your name" error={errors.name}><input id="name" name="name" autoComplete="name" value={d.name} onChange={(e) => set("name", e.target.value)} className={control} {...invalid(errors.name, "name")} /></Field>
            <Field id="email" label="Email address" error={errors.email}><input id="email" name="email" type="email" autoComplete="email" value={d.email} onChange={(e) => set("email", e.target.value)} className={control} {...invalid(errors.email, "email")} /></Field>
          </Row>
          <Field id="who" label="Who are you?" error={errors.who}>
            <Select id="who" error={errors.who} value={d.who} onChange={(e) => set("who", e.target.value)}>
              <option value="" disabled>Choose one</option>
              {WHO.map((x) => <option key={x}>{x}</option>)}
            </Select>
          </Field>
          <Field id="message" label="Your message" error={errors.message}>
            <textarea id="message" name="message" rows={6} maxLength={2000} value={d.message} onChange={(e) => set("message", e.target.value)} className={cn(control, "resize-y")} {...invalid(errors.message, "message")} />
          </Field>
          <Submit busy={busy} busyLabel="Sending…">Send message</Submit>
          <p className="mt-4 text-[0.9rem] text-mute">We use this only to reply to you. See our <Link className="underline underline-offset-4" href="/privacy">Privacy Policy</Link>.</p>
        </form>
      )}
    </div>
  );
}
