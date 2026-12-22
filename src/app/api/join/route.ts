import { joinSchema, fieldErrors } from "@/lib/join-schema";
import { sendJoinEmails } from "@/lib/email";

/**
 * POST /api/join
 * Body: a student waitlist entry or a mentor application (see lib/join-schema.ts).
 * Returns { ok: true } or { ok: false, errors: { field: message } }.
 *
 * Storage is not connected yet: entries only trigger the (not yet connected) emails.
 * When you add storage (a database or a sheet), save the entry before sending emails.
 */
export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ ok: false, errors: { form: "The form couldn't be read. Refresh the page and try again." } }, { status: 400 });
  }

  // Honeypot: real people never fill the hidden "Leave blank" field. Pretend success for bots.
  if (body && typeof body === "object" && "website" in body && (body as { website?: unknown }).website) {
    return Response.json({ ok: true });
  }

  const parsed = joinSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json({ ok: false, errors: fieldErrors(parsed.error) }, { status: 400 });
  }

  try {
    await sendJoinEmails(parsed.data);
  } catch (err) {
    console.error("[join] email failed", err);
    // The sign-up itself is still valid; don't make the person retry because email failed.
  }

  return Response.json({ ok: true });
}
