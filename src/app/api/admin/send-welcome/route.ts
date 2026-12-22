import { guarded, log } from "@/lib/server/admin";
import { query } from "@/lib/server/db";
import { json } from "@/lib/server/security";
import { emailConnected, sendWelcome } from "@/lib/server/email";

export const maxDuration = 60;

/** Sends the welcome email to everyone who never got one, 20 at a time. The page keeps calling until none are left. */
export const POST = guarded(async (request) => {
  if (!emailConnected()) return json({ ok: false, error: "Email isn't connected yet." }, 400);
  const { since } = ((await request.json().catch(() => null)) ?? {}) as { since?: string };
  const start = since && !Number.isNaN(Date.parse(since)) ? new Date(since) : new Date();
  const rows = await query<{ id: string }>(
    `SELECT s.id FROM lattic.students s WHERE s.removed_at IS NULL AND s.bounced_at IS NULL
       AND NOT EXISTS (SELECT 1 FROM lattic.emails e WHERE e.student_id=s.id AND e.kind='welcome' AND (e.status IN ('sent','delivered','complained','bounced') OR e.created_at >= $1))
     ORDER BY s.created_at LIMIT 20`,
    [start],
  );
  let sent = 0;
  for (const r of rows) {
    if ((await sendWelcome(r.id)) === "sent") sent++;
    await new Promise((done) => setTimeout(done, 550)); // stay under Resend's speed limit
  }
  if (rows.length) await log("sent waiting welcome emails", null, { sent, failed: rows.length - sent });
  return json({ ok: true, sent, failed: rows.length - sent, more: rows.length === 20, since: start.toISOString() });
});
