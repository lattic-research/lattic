import { fieldErrors, mentorSchema } from "@/lib/join-schema";
import { query } from "@/lib/server/db";
import { allow, failed, json, networkId, sameOrigin, tooMany } from "@/lib/server/security";

/** Saves a mentor application. Read them on the admin page. */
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
    await query("INSERT INTO lattic.mentor_applications (name,email,institution,degree,field,hours,profile_url,why) VALUES ($1,$2,$3,$4,$5,$6,$7,$8)", [d.name, d.email, d.institution, d.degree, d.field, d.hours, d.profileUrl || null, d.why]);
    return json({ ok: true });
  } catch (err) {
    console.error("[mentor] save failed", err);
    return failed();
  }
}
