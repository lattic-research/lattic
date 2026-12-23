"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { ButtonLink } from "@/components/primitives";
import { useStudent } from "./invite-panel";
import { StatusCard } from "./status-card";
import { DONE_KEY, send, store, STUDENT_KEY } from "./client";

const watchHash = (cb: () => void) => {
  window.addEventListener("hashchange", cb);
  return () => window.removeEventListener("hashchange", cb);
};

/** A student's own page. The secret link in their email is the key, so there is no login. */
export function StudentPage({ token }: { token: string }) {
  const [gone, setGone] = useState(false);
  const { student, state } = useStudent(gone ? null : token);
  const wantsOut = useSyncExternalStore(watchHash, () => window.location.hash === "#remove", () => false);
  const [asking, setAsking] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const box = useRef<HTMLDivElement>(null);
  const open = asking || wantsOut;
  const ready = Boolean(student);

  // Opened from the email on a new phone or laptop: remember them here too, unless someone else already is.
  const complete = student?.complete;
  useEffect(() => {
    if (complete === undefined) return;
    const known = store.get("local", STUDENT_KEY);
    if (!known) store.set("local", STUDENT_KEY, token);
    if (complete && (!known || known === token)) store.set("local", DONE_KEY, token);
  }, [complete, token]);

  useEffect(() => {
    if (open && ready) box.current?.scrollIntoView({ block: "center" });
  }, [open, ready]);

  const remove = async () => {
    if (busy) return;
    setBusy(true);
    const r = await send(`/api/waitlist/${token}`, "DELETE");
    setBusy(false);
    if (!r.ok && !r.missing) return setError("That didn't work. Please try again.");
    if (store.get("local", STUDENT_KEY) === token) store.set("local", STUDENT_KEY, null);
    setGone(true);
  };

  if (gone)
    return (
      <Message title="You've been removed." text="Your details are deleted, and we won't email you again.">
        <ButtonLink href="/" variant="quiet">Go to the home page</ButtonLink>
      </Message>
    );
  if (state === "missing")
    return (
      <Message title="We can't find this page." text="The link may be cut off, or this place was removed. Try the button in your welcome email again.">
        <ButtonLink href="/waitlist">Join the waitlist</ButtonLink>
      </Message>
    );
  if (!student)
    return <p role="status" className="grid min-h-[360px] place-content-center text-center text-mute">{state === "offline" ? "We can't reach your page right now. We'll keep trying." : "Finding your place…"}</p>;

  return (
    <>
      <StatusCard student={student} token={token} title={`Hi ${student.name}, you're in early.`}>
        <p className="text-[0.92rem] text-mute">Keep this page&apos;s link private. Share your invite link instead.</p>
      </StatusCard>
      <div ref={box} className="mt-6 border-t border-line pt-5 text-[0.95rem]">
        {open ? (
          <div className="rounded-[14px] border border-[#ff8a8a]/40 bg-[#ff8a8a]/[0.07] p-5">
            <p className="font-semibold text-paper">Leave the waitlist?</p>
            <p className="mt-1.5 text-soft">This deletes your details and your place. It can&apos;t be undone.</p>
            {error && <p role="alert" className="mt-2 text-[#ff9f9f]">{error}</p>}
            <div className="mt-4 flex flex-wrap gap-2.5">
              <button type="button" onClick={remove} aria-disabled={busy} className="rounded-[10px] bg-[#ff8a8a] px-5 py-3 font-semibold text-ink aria-disabled:opacity-60">{busy ? "Removing…" : "Yes, remove me"}</button>
              <button type="button" onClick={() => { setAsking(false); if (wantsOut) window.location.hash = ""; }} className="rounded-[10px] border border-line px-5 py-3 text-soft">Keep my place</button>
            </div>
          </div>
        ) : (
          <button type="button" onClick={() => setAsking(true)} className="text-mute underline decoration-line underline-offset-4 hover:text-paper">Remove me from the waitlist</button>
        )}
      </div>
    </>
  );
}

function Message({ title, text, children }: { title: string; text: string; children: React.ReactNode }) {
  return (
    <div className="py-6">
      <h1 className="font-display text-[2.2rem] leading-tight font-medium">{title}</h1>
      <p className="mt-3 mb-7 max-w-[46ch] text-soft">{text}</p>
      {children}
    </div>
  );
}
