import { after } from "next/server";
import { contactSchema } from "@/lib/contact-schema";
import { fieldErrors } from "@/lib/join-schema";
import { one } from "@/lib/server/db";
import { sendContact } from "@/lib/server/email";
import { allow, failed, json, networkId, sameOrigin, tooMany } from "@/lib/server/security";

/** Saves a message from the contact page, then emails it to the team. The admin page lists them all. */
export async function POST(request: Request) {
  if (!sameOrigin(request)) return json({ ok: false, errors: { form: "Open the contact page and try again." } }, 403);
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body || typeof body !== "object") return json({ ok: false, errors: { form: "The form couldn't be read. Refresh the page and try again." } }, 400);
  if (body.website) return json({ ok: false, errors: { form: "That didn't send. Please try again." } }, 400);
  const parsed = contactSchema.safeParse(body);
  if (!parsed.success) return json({ ok: false, errors: fieldErrors(parsed.error) }, 400);
  try {
    if (!(await allow(`contact:${networkId(request)}`, 10, 10))) return tooMany();
    const d = parsed.data;
    // A double tap, or a retry on bad internet, must not make a second copy.
    if (await one("SELECT 1 AS x FROM lattic.contact_messages WHERE lower(email)=lower($1) AND message=$2 AND created_at > now() - interval '1 day'", [d.email, d.message])) return json({ ok: true });
    const row = await one<{ id: string }>("INSERT INTO lattic.contact_messages (name,email,who,message) VALUES ($1,$2,$3,$4) RETURNING id", [d.name, d.email, d.who, d.message]);
    // At most 40 of these emails a day, so a flood of messages can't use up the emails students and mentors need.
    // Anything past that is still saved, and marked "not sent" on the admin page.
    const today = await one<{ n: number }>("SELECT count(*)::int AS n FROM lattic.emails WHERE kind='contact message' AND created_at > now() - interval '1 day'");
    if ((today?.n ?? 0) < 40) after(() => sendContact(row!.id));
    return json({ ok: true });
  } catch (err) {
    console.error("[contact] save failed", err);
    return failed();
  }
}
