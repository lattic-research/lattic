import { guarded, log } from "@/lib/server/admin";
import { mentorOne, mentorQuery } from "@/lib/server/db";
import { sendMentorReceived } from "@/lib/server/email";
import { json } from "@/lib/server/security";

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;

/** Send the confirmation email again, or delete one mentor application for good. */
export const POST = guarded<{ params: Promise<{ id: string }> }>(async (request, { params }) => {
  const { id } = await params;
  if (!UUID.test(id) || !(await mentorOne("SELECT 1 AS x FROM lattic.mentor_applications WHERE id=$1", [id]))) return json({ ok: false, error: "That application isn't in the database any more." }, 404);
  const { action } = ((await request.json().catch(() => null)) ?? {}) as { action?: string };
  if (action === "send email") {
    const status = await sendMentorReceived(id);
    await log("sent mentor email", null, { mentor: id, result: status });
    return status === "sent" ? json({ ok: true }) : json({ ok: false, error: status === "not_connected" ? "Email isn't connected yet." : "The email didn't go out. See the reason in the Mentor emails tab." }, 502);
  }
  if (action === "delete forever") {
    await mentorQuery("DELETE FROM lattic.mentor_applications WHERE id=$1", [id]); // their emails go too
    await log("deleted mentor application", null, { mentor: id });
    return json({ ok: true });
  }
  return json({ ok: false, error: "Unknown action." }, 400);
});
