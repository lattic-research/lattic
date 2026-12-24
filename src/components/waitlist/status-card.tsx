"use client";

import Link from "next/link";
import { useState } from "react";
import { suggestEmail, type StudentStatus } from "@/lib/waitlist";
import { control, ErrorText, invalid } from "@/components/form-fields";
import { LINKS } from "@/components/social";
import { InvitePanel } from "./invite-panel";
import { copyText, send } from "./client";

export const quietLink = "text-apricot underline decoration-apricot/40 underline-offset-4 transition-colors hover:decoration-apricot";

function EmailLine({ student, token }: { student: StudentStatus; token: string }) {
  const [editing, setEditing] = useState(false);
  const [email, setEmail] = useState(student.email);
  const [error, setError] = useState<string>();
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const hint = editing ? suggestEmail(email) : null;

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    const r = await send(`/api/waitlist/${token}`, "PATCH", { newEmail: email });
    setBusy(false);
    if (!r.ok) return setError(r.errors?.newEmail ?? r.errors?.form ?? "That didn't save. Please try again.");
    setError(undefined);
    setEditing(false);
    window.dispatchEvent(new Event("lattic:refresh"));
  };

  const where = <strong className="font-semibold break-all text-paper">{student.email}</strong>;
  const late = student.emailStatus === "not_connected" || student.emailStatus === "problem";
  return (
    <div className="text-[0.98rem] text-soft">
      <p aria-live="polite">
        {student.emailStatus === "sending" && <>Sending your welcome email to {where}…</>}
        {student.emailStatus === "sent" && <>We&apos;ve emailed {where}. Can&apos;t see it? Check spam.</>}
        {student.emailStatus === "bounced" && <span className="text-[#ff9f9f]">Our email to {where} came back. Is the address right?</span>}
        {late && <>Your welcome email to {where} will come a little later. Save your page link for now.</>}{" "}
        {!editing && (
          <button type="button" className={quietLink} onClick={() => { setEmail(student.email); setEditing(true); }}>
            Wrong email? Fix it
          </button>
        )}
      </p>
      {late && (
        <button type="button" className={`${quietLink} mt-2`} onClick={async () => setCopied(await copyText(`${window.location.origin}/my/${token}`))}>
          <span aria-live="polite">{copied ? "Page link copied" : "Copy my page link"}</span>
        </button>
      )}
      {editing && (
        <form onSubmit={save} noValidate className="mt-3 grid gap-2 sm:grid-cols-[1fr_auto]">
          <label htmlFor="newEmail" className="sr-only">Correct email address</label>
          <input id="newEmail" type="email" autoComplete="email" autoFocus value={email} onChange={(e) => { setEmail(e.target.value); setError(undefined); }} className={control} {...invalid(error, "newEmail")} />
          <div className="flex gap-2">
            <button type="submit" aria-disabled={busy} className="flex-1 rounded-[10px] bg-apricot px-5 py-3 font-semibold text-ink aria-disabled:opacity-60">{busy ? "Saving…" : "Save"}</button>
            <button type="button" onClick={() => { setEditing(false); setError(undefined); }} className="rounded-[10px] border border-line px-4 py-3 text-soft">Cancel</button>
          </div>
          {hint && <p className="text-[0.88rem] text-mute sm:col-span-2">Did you mean <button type="button" className={quietLink} onClick={() => setEmail(hint)}>{hint}</button>?</p>}
          <div className="sm:col-span-2"><ErrorText id="newEmail">{error}</ErrorText></div>
        </form>
      )}
    </div>
  );
}

/** What a student sees once they're on the list: on the waitlist page right after joining, and on their own page. */
export function StatusCard({ student, token, title, headingRef, children }: { student: StudentStatus; token: string; title: string; headingRef?: React.Ref<HTMLHeadingElement>; children?: React.ReactNode }) {
  return (
    <div>
      <p data-rise className="inline-flex rounded-full bg-mint/[0.12] px-3 py-1.5 text-[0.85rem] leading-none font-semibold text-mint">Early access</p>
      <h2 data-rise ref={headingRef} tabIndex={-1} className="font-display mt-4 text-[clamp(1.9rem,4vw,2.6rem)] leading-[1.06] font-medium break-words outline-none">{title}</h2>
      <p data-rise className="mt-3 text-soft">Seats are limited, and you&apos;ll be able to apply before the public.</p>
      <div data-rise><InvitePanel student={student} className="mt-6" /></div>
      <div data-rise className="mt-6 grid gap-3 border-t border-line pt-5">
        <p className="text-soft">
          <strong className="font-semibold text-paper">Watch your inbox in January.</strong>{" "}
          {student.grade === "12" ? "You'll have finished school by April, so we'll email you about other ways to join." : "Your early application link comes by email."}
        </p>
        <p className="text-soft">
          <strong className="font-semibold text-paper">Don&apos;t want to wait?</strong>{" "}
          <Link className={quietLink} href="/what-is-research">Find out what research really is</Link>
        </p>
        {LINKS.whatsapp && (
          <p className="text-soft">
            <strong className="font-semibold text-paper">Stay in the loop.</strong>{" "}
            <a className={quietLink} href={LINKS.whatsapp} target="_blank" rel="noopener noreferrer">Join us on WhatsApp</a>
          </p>
        )}
        <EmailLine student={student} token={token} />
        {children}
      </div>
    </div>
  );
}

export function PageLink({ token }: { token: string }) {
  return <Link className={quietLink} href={`/my/${token}`} prefetch={false}>Open my page</Link>;
}
