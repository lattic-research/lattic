import { allow, json, networkId, sameOrigin } from "@/lib/server/security";
import { startSignIn } from "@/lib/server/admin";

export async function POST(request: Request) {
  if (!sameOrigin(request)) return json({ ok: false, error: "Not allowed." }, 403);
  try {
    const body = (await request.json().catch(() => ({}))) as { email?: unknown };
    if (typeof body?.email !== "string" || !body.email.includes("@")) return json({ ok: false, error: "Enter the admin email address." }, 400);
    if (!(await allow(`login:${networkId(request)}`, 6, 15)) || !(await allow("login:everyone", 30, 60))) return json({ ok: false, error: "Too many codes asked for. Wait 15 minutes and try again." }, 429);
    const r = await startSignIn(body.email);
    return json(r, r.ok ? 200 : 503);
  } catch (err) {
    console.error("[admin] login failed", err);
    return json({ ok: false, error: "Something went wrong. Try again." }, 503);
  }
}
