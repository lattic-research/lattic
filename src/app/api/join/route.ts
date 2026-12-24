import { after } from "next/server";
import { COMMIT_TEXT, fieldErrors, mentorSchema } from "@/lib/join-schema";
import { mentorOne } from "@/lib/server/db";
import { sendMentorReceived } from "@/lib/server/email";
import { allow, failed, json, networkId, sameOrigin, tooMany } from "@/lib/server/security";

/** Saves a mentor application in the mentor database, then emails them in the background. Read them on the admin page. */
export async function POST(request: Request) {
  if (!sameOrigin(request)) return json({ ok: false, errors: { form: "Open the mentor page and try again." } }, 403);
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body || typeof body !== "object") return json({ ok: false, errors: { form: "The form couldn't be read. Refresh the page and try again." } }, 400);
  if (body.website) return json({ ok: false, errors: { form: "That didn't save. Please try again." } }, 400);
  const parsed = mentorSchema.safeParse(body);
  if (!parsed.success) return json({ ok: false, errors: fieldErrors(parsed.error) }, 400);
  try {
    if (!(await allow(`mentor:${networkId(request)}`, 20, 10))) return tooMany();
    const d = parsed.data;
    // A double tap, or a retry on bad internet, must not make a second copy.
    const same = await mentorOne("SELECT 1 AS x FROM lattic.mentor_applications WHERE lower(email)=lower($1) AND why=$2 AND created_at > now() - interval '1 day'", [d.email, d.why]);
    if (same) return json({ ok: true });
    const row = await mentorOne<{ id: string }>(
      "INSERT INTO lattic.mentor_applications (name,email,institution,degree,field,hours,profile_url,why,commit_text) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING id",
      [d.name, d.email, d.institution, d.degree, d.field, d.hours, d.profileUrl || null, d.why, COMMIT_TEXT],
    );
    // One confirmation a day per address, so nobody can use the form to flood someone's inbox.
    const recent = await mentorOne("SELECT 1 AS x FROM lattic.mentor_emails WHERE lower(to_email)=lower($1) AND created_at > now() - interval '1 day'", [d.email]);
    if (!recent) after(() => sendMentorReceived(row!.id));
    return json({ ok: true });
  } catch (err) {
    console.error("[mentor] save failed", err);
    return failed();
  }
}
