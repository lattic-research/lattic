import { connection } from "next/server";
import { firstName } from "@/lib/waitlist";
import { allow, json, networkId, tooMany } from "@/lib/server/security";
import { inviter } from "@/lib/server/students";

/** Who does this invite code belong to? Gives a first name and nothing else. */
export async function GET(request: Request, { params }: { params: Promise<{ code: string }> }) {
  await connection();
  try {
    if (!(await allow(`code:${networkId(request)}`, 200, 10))) return tooMany();
    const friend = await inviter((await params).code);
    return json({ ok: true, name: friend ? firstName(friend.name) : null });
  } catch (err) {
    console.error("[referral] lookup failed", err);
    return json({ ok: false }, 503);
  }
}
