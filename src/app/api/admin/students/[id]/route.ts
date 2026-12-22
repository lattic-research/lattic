import { STUDENT_SELECT, guarded, log } from "@/lib/server/admin";
import { one, query } from "@/lib/server/db";
import { json } from "@/lib/server/security";
import { sendWelcome } from "@/lib/server/email";
import { emailKey } from "@/lib/server/students";
import { adminEditSchema, fieldErrors } from "@/lib/waitlist";

type Ctx = { params: Promise<{ id: string }> };
const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;
const missing = () => json({ ok: false, error: "That student isn't in the database any more." }, 404);
const find = (id: string) => (UUID.test(id) ? one<Record<string, unknown>>(`${STUDENT_SELECT} WHERE s.id=$1`, [id]) : null);

export const GET = guarded<Ctx>(async (_request, { params }) => {
  const { id } = await params;
  const student = await find(id);
  if (!student) return missing();
  const [friends, emails, activity] = await Promise.all([
    query("SELECT id, name, email, created_at, removed_at, bounced_at, flags FROM lattic.students WHERE referred_by=$1 ORDER BY created_at", [id]),
    query("SELECT created_at, kind, to_email, status, error FROM lattic.emails WHERE student_id=$1 ORDER BY created_at DESC", [id]),
    query("SELECT at, action, detail FROM lattic.admin_log WHERE student_id=$1 ORDER BY id DESC", [id]),
  ]);
  return json({ ok: true, student, friends, emails, activity });
});

export const PATCH = guarded<Ctx>(async (request, { params }) => {
  const { id } = await params;
  const before = await find(id);
  if (!before) return missing();
  const parsed = adminEditSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return json({ ok: false, errors: fieldErrors(parsed.error), error: Object.values(fieldErrors(parsed.error))[0] }, 400);
  const d = parsed.data;
  const next: Record<string, string | null> = {};
  if (d.name !== undefined) next.name = d.name;
  if (d.email !== undefined) next.email = d.email;
  if (d.grade !== undefined) {
    next.grade = d.grade;
    next.grade_other = d.grade === "Other" ? (d.gradeOther ?? null) : null;
  }
  if (d.city !== undefined) next.city = d.city || null;
  if (d.school !== undefined) next.school = d.school || null;
  if (d.question !== undefined) next.question = d.question || null;
  if (d.note !== undefined) next.admin_note = d.note || null;
  const changed = Object.keys(next).filter((k) => next[k] !== before[k]);
  if (!changed.length) return json({ ok: true });
  const cols = [...changed];
  const values: unknown[] = changed.map((k) => next[k]);
  if (changed.includes("email")) {
    cols.push("email_key", "bounced_at");
    values.push(emailKey(next.email!), null);
  }
  try {
    await query(`UPDATE lattic.students SET ${cols.map((c, i) => `${c}=$${i + 2}`).join(", ")}, updated_at=now() WHERE id=$1`, [id, ...values]);
  } catch (err) {
    if ((err as { code?: string }).code === "23505") return json({ ok: false, error: "Another student already uses that email." }, 409);
    throw err;
  }
  await log("edited", id, { changed: Object.fromEntries(changed.map((k) => [k, { from: before[k], to: next[k] }])) });
  return json({ ok: true });
});

export const POST = guarded<Ctx>(async (request, { params }) => {
  const { id } = await params;
  if (!(await find(id))) return missing();
  const { action } = ((await request.json().catch(() => null)) ?? {}) as { action?: string };
  switch (action) {
    case "remove":
      await query("UPDATE lattic.students SET removed_at=now(), updated_at=now() WHERE id=$1", [id]);
      break;
    case "restore":
      await query("UPDATE lattic.students SET removed_at=NULL, updated_at=now() WHERE id=$1", [id]);
      break;
    case "clear flags":
      await query("UPDATE lattic.students SET flags='{}', updated_at=now() WHERE id=$1", [id]);
      break;
    case "send welcome email": {
      const status = await sendWelcome(id);
      await log(action, id, { result: status });
      return status === "sent" ? json({ ok: true }) : json({ ok: false, error: status === "not_connected" ? "Email isn't connected yet." : "The email didn't go out. See the reason in the list below." }, 502);
    }
    case "delete forever":
      // Emails go with the student. The log keeps the fact of the deletion, without any personal details.
      await query("DELETE FROM lattic.students WHERE id=$1", [id]);
      await query("UPDATE lattic.admin_log SET detail='{}' WHERE student_id=$1", [id]);
      break;
    default:
      return json({ ok: false, error: "Unknown action." }, 400);
  }
  await log(action, id);
  return json({ ok: true });
});
