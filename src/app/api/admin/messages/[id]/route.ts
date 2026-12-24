import { guarded, log } from "@/lib/server/admin";
import { one, query } from "@/lib/server/db";
import { sendContact } from "@/lib/server/email";
import { json } from "@/lib/server/security";

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;

/** Email one contact message to the team again, or delete it for good. */
export const POST = guarded<{ params: Promise<{ id: string }> }>(async (request, { params }) => {
  const { id } = await params;
  if (!UUID.test(id) || !(await one("SELECT 1 AS x FROM lattic.contact_messages WHERE id=$1", [id]))) return json({ ok: false, error: "That message isn't in the database any more." }, 404);
  const { action } = ((await request.json().catch(() => null)) ?? {}) as { action?: string };
  if (action === "send email") {
    const status = await sendContact(id);
    await log("emailed contact message", null, { message: id, result: status });
    return status === "sent" ? json({ ok: true }) : json({ ok: false, error: status === "not_connected" ? "Email isn't connected yet." : "The email didn't go out. Check Resend, then try again." }, 502);
  }
  if (action === "delete forever") {
    await query("DELETE FROM lattic.contact_messages WHERE id=$1", [id]);
    await log("deleted contact message", null, { message: id });
    return json({ ok: true });
  }
  return json({ ok: false, error: "Unknown action." }, 400);
});
