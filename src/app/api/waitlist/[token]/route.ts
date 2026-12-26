import { after, connection } from "next/server";
import { emailSchema, fieldErrors, stepTwoSchema } from "@/lib/waitlist";
import { allow, failed, json, networkId, sameOrigin, tooMany } from "@/lib/server/security";
import { checkInviter, sendWelcome } from "@/lib/server/email";
import { byToken, changeEmail, deleteStudent, parsePhone, saveStepTwo, toStatus } from "@/lib/server/students";

type Ctx = { params: Promise<{ token: string }> };
const missing = () => json({ ok: false, missing: true, errors: { form: "We couldn't find that page. Use the link in your email." } }, 404);

/** The student's own numbers. Polled every few seconds, so the friend count moves by itself. */
export async function GET(_request: Request, { params }: Ctx) {
  await connection();
  try {
    const s = await byToken((await params).token);
    return s ? json({ ok: true, student: toStatus(s) }) : missing();
  } catch (err) {
    console.error("[waitlist] read failed", err);
    return json({ ok: false }, 503);
  }
}

/** Step 2, or a corrected email address. */
export async function PATCH(request: Request, { params }: Ctx) {
  if (!sameOrigin(request)) return json({ ok: false, errors: { form: "Open the waitlist page and try again." } }, 403);
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body || typeof body !== "object") return json({ ok: false, errors: { form: "The form couldn't be read. Refresh the page and try again." } }, 400);
  try {
    if (!(await allow(`edit:${networkId(request)}`, 160, 10))) return tooMany();
    const s = await byToken((await params).token);
    if (!s) return missing();

    if ("newEmail" in body) {
      const email = emailSchema.safeParse(body.newEmail);
      if (!email.success) return json({ ok: false, errors: { newEmail: email.error.issues[0].message } }, 400);
      if (email.data === s.email) return json({ ok: false, errors: { newEmail: "That's the address we already have." } }, 400);
      if (!(await allow(`email:${s.id}`, 4, 60))) return json({ ok: false, errors: { newEmail: "You've changed this a few times. Try again in an hour." } }, 429);
      if (!(await changeEmail(s.id, email.data))) return json({ ok: false, errors: { newEmail: "That address is already on the waitlist." } }, 409);
      after(() => sendWelcome(s.id));
      return json({ ok: true });
    }

    const parsed = stepTwoSchema.safeParse({ ...body, heardFrom: s.referred_by ? "Friend" : body.heardFrom });
    if (!parsed.success) return json({ ok: false, errors: fieldErrors(parsed.error) }, 400);
    const phone = parsePhone(parsed.data.phone, parsed.data.phoneCountry);
    if (!phone.ok) return json({ ok: false, errors: { phone: "That number doesn't look right for this country. Fix it, or leave it empty." } }, 400);
    const r = await saveStepTwo(s, { ...parsed.data, phone: phone.value, phoneCountry: phone.country });
    // An invite code typed in step 2 can be someone's third friend. By now their welcome email has usually arrived.
    if (r.ok && !s.referred_by && parsed.data.code && ["sent", "delivered"].includes(s.email_status ?? "")) after(() => checkInviter(s.id));
    return r.ok ? json({ ok: true }) : json({ ok: false, errors: { code: r.error } }, 400);
  } catch (err) {
    console.error("[waitlist] update failed", err);
    return failed();
  }
}

/** "Remove me": deletes everything we hold about this student. */
export async function DELETE(request: Request, { params }: Ctx) {
  if (!sameOrigin(request)) return json({ ok: false }, 403);
  try {
    const s = await byToken((await params).token);
    if (!s) return missing();
    await deleteStudent(s.id);
    return json({ ok: true });
  } catch (err) {
    console.error("[waitlist] delete failed", err);
    return failed();
  }
}
