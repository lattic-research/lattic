import { after } from "next/server";
import { cleanCode, fieldErrors, stepOneSchema } from "@/lib/waitlist";
import { allow, failed, json, networkId, sameOrigin, tooMany } from "@/lib/server/security";
import { one } from "@/lib/server/db";
import { emailConnected, sendWelcome } from "@/lib/server/email";
import { cleanSource, createStudent } from "@/lib/server/students";

/** Step 1 of the student waitlist. Saves straight away, then sends the welcome email in the background. */
export async function POST(request: Request) {
  if (!sameOrigin(request)) return json({ ok: false, errors: { form: "Open the waitlist page and try again." } }, 403);
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body || typeof body !== "object") return json({ ok: false, errors: { form: "The form couldn't be read. Refresh the page and try again." } }, 400);
  // Hidden field that people never see. Bots fill it in.
  if (body.website) return json({ ok: false, errors: { form: "That didn't save. Please try again." } }, 400);

  const parsed = stepOneSchema.safeParse(body);
  if (!parsed.success) return json({ ok: false, errors: fieldErrors(parsed.error) }, 400);

  try {
    const net = networkId(request);
    // High enough for a whole class signing up on one school Wi-Fi.
    if (!(await allow(`join:${net}`, 80, 10))) return tooMany();
    const joinKey = typeof body.joinKey === "string" && /^[\w-]{20,64}$/.test(body.joinKey) ? body.joinKey : null;
    const { created, existing } = await createStudent({
      ...parsed.data,
      code: typeof body.code === "string" ? cleanCode(body.code) : "",
      source: cleanSource(body.source),
      networkId: net,
      joinKey,
    });
    if (created) {
      after(() => sendWelcome(created.id));
      return json({ ok: true, token: created.page_token });
    }
    if (existing.removed_at) return json({ ok: false, errors: { email: "This email can't join the waitlist. Write to research.lattic@gmail.com if that's a mistake." } }, 409);

    // The same browser trying again, because the first answer never reached it: carry on as if it had.
    if (joinKey && existing.join_key === joinKey) return json({ ok: true, token: existing.page_token });

    // Already on the list: email their link again, at most once every 10 minutes. Never show it on screen, because
    // anyone could type someone else's address.
    let emailed = false;
    if (emailConnected()) {
      const recent = await one("SELECT 1 AS x FROM lattic.emails WHERE student_id=$1 AND kind='welcome' AND created_at > now() - interval '10 minutes'", [existing.id]);
      if (!recent) after(() => sendWelcome(existing.id));
      emailed = true;
    }
    return json({ ok: true, already: true, emailed });
  } catch (err) {
    console.error("[waitlist] save failed", err);
    return failed();
  }
}
