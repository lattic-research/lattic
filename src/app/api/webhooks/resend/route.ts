import { after } from "next/server";
import { createHmac, timingSafeEqual } from "node:crypto";
import { mentorQuery, query } from "@/lib/server/db";
import { checkInviter, forwardReceived } from "@/lib/server/email";
import { json } from "@/lib/server/security";

/**
 * Resend tells us here when an email arrives or bounces. A bounced address stops counting as a friend.
 * It also tells us when someone writes to a lattic.in address, and we pass that on to the team's Gmail.
 * Needs RESEND_WEBHOOK_SECRET (Resend → Webhooks → signing secret).
 */
function genuine(request: Request, body: string): boolean {
  const secret = process.env.RESEND_WEBHOOK_SECRET;
  const id = request.headers.get("svix-id");
  const at = request.headers.get("svix-timestamp");
  const sent = request.headers.get("svix-signature");
  if (!secret || !id || !at || !sent) return false;
  if (!(Math.abs(Date.now() / 1000 - Number(at)) < 300)) return false;
  const good = createHmac("sha256", Buffer.from(secret.replace(/^whsec_/, ""), "base64")).update(`${id}.${at}.${body}`).digest();
  return sent.split(" ").some((part) => {
    const given = Buffer.from(part.split(",")[1] ?? "", "base64");
    return given.length === good.length && timingSafeEqual(given, good);
  });
}

export async function POST(request: Request) {
  const body = await request.text();
  if (!genuine(request, body)) return json({ ok: false }, 401);
  try {
    const event = JSON.parse(body) as { type?: string; data?: { email_id?: string; bounce?: { type?: string; message?: string } } };
    if (event.type === "email.received" && event.data?.email_id) return json({ ok: true }, (await forwardReceived(event.data.email_id)) ? 200 : 500);
    const status = { "email.delivered": "delivered", "email.bounced": "bounced", "email.complained": "complained", "email.failed": "failed" }[event.type ?? ""];
    const id = event.data?.email_id;
    if (!status || !id) return json({ ok: true });
    const reason = event.data?.bounce?.message?.slice(0, 300) ?? null;
    const rows = await query<{ student_id: string | null; to_email: string }>(
      // A late "delivered" must not hide a bounce.
      `UPDATE lattic.emails SET status=$2, error=COALESCE($3, error), updated_at=now()
       WHERE provider_id=$1 AND NOT (status IN ('bounced','complained') AND $2='delivered') RETURNING student_id, to_email`,
      [id, status, reason],
    );
    const temporary = event.data?.bounce?.type?.toLowerCase() === "transient";
    if (status === "bounced" && !temporary && rows[0]?.student_id)
      await query("UPDATE lattic.students SET bounced_at=now() WHERE id=$1 AND email=$2", [rows[0].student_id, rows[0].to_email]);
    // The friend's address is real, so they count for good. That may be the third friend for whoever invited them.
    const friend = rows[0]?.student_id;
    if (status === "delivered" && friend) after(() => checkInviter(friend));
    if (!rows.length) {
      // Not a student's email, so look in the mentor database.
      const mentor = await mentorQuery<{ mentor_id: string }>(
        `UPDATE lattic.mentor_emails SET status=$2, error=COALESCE($3, error), updated_at=now()
         WHERE provider_id=$1 AND NOT (status IN ('bounced','complained') AND $2='delivered') RETURNING mentor_id`,
        [id, status, reason],
      );
      if (status === "bounced" && !temporary && mentor[0]) await mentorQuery("UPDATE lattic.mentor_applications SET bounced_at=now() WHERE id=$1", [mentor[0].mentor_id]);
    }
    return json({ ok: true });
  } catch (err) {
    console.error("[webhook] failed", err);
    return json({ ok: false }, 500); // Resend tries again later
  }
}
