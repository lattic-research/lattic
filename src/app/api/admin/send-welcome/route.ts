import { MENTORS_WAITING, guarded, log } from "@/lib/server/admin";
import { mentorQuery, query } from "@/lib/server/db";
import { json } from "@/lib/server/security";
import { emailConnected, PRIORITY_WAITING, sendMentorReceived, sendPriority, sendWelcome } from "@/lib/server/email";

export const maxDuration = 60;

/** Sends the first email to every student (or, with who: "mentors", every mentor) who never got one, or the priority email with who: "priority", 20 at a time. The page keeps calling until none are left. */
export const POST = guarded(async (request) => {
  if (!emailConnected()) return json({ ok: false, error: "Email isn't connected yet." }, 400);
  const { since, who } = ((await request.json().catch(() => null)) ?? {}) as { since?: string; who?: string };
  const mentors = who === "mentors", priority = who === "priority";
  const start = since && !Number.isNaN(Date.parse(since)) ? new Date(since) : new Date();
  const rows = mentors
    ? await mentorQuery<{ id: string }>(
        `SELECT DISTINCT ON (lower(m.email)) m.id ${MENTORS_WAITING}
         AND NOT EXISTS (SELECT 1 FROM lattic.mentor_emails e WHERE lower(e.to_email)=lower(m.email) AND e.created_at >= $1) ORDER BY lower(m.email), m.created_at DESC LIMIT 20`,
        [start],
      )
    : priority
    ? await query<{ id: string }>(`SELECT s.id ${PRIORITY_WAITING} AND NOT EXISTS (SELECT 1 FROM lattic.emails e WHERE e.student_id=s.id AND e.kind='priority access' AND e.created_at >= $1) ORDER BY s.created_at LIMIT 20`, [start])
    : await query<{ id: string }>(
    `SELECT s.id FROM lattic.students s WHERE s.removed_at IS NULL AND s.bounced_at IS NULL
       AND NOT EXISTS (SELECT 1 FROM lattic.emails e WHERE e.student_id=s.id AND e.kind='welcome' AND (e.status IN ('sent','delivered','complained','bounced') OR e.created_at >= $1))
     ORDER BY s.created_at LIMIT 20`,
    [start],
  );
  let sent = 0;
  for (const r of rows) {
    if ((await (mentors ? sendMentorReceived : priority ? sendPriority : sendWelcome)(r.id)) === "sent") sent++;
    await new Promise((done) => setTimeout(done, 550)); // stay under Resend's speed limit
  }
  if (rows.length) await log(mentors ? "sent waiting mentor emails" : priority ? "sent waiting priority emails" : "sent waiting welcome emails", null, { sent, failed: rows.length - sent });
  return json({ ok: true, sent, failed: rows.length - sent, more: rows.length === 20, since: start.toISOString() });
});
