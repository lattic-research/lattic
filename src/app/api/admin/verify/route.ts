import { allow, json, networkId, sameOrigin } from "@/lib/server/security";
import { finishSignIn } from "@/lib/server/admin";

export async function POST(request: Request) {
  if (!sameOrigin(request)) return json({ ok: false, error: "Not allowed." }, 403);
  try {
    if (!(await allow(`verify:${networkId(request)}`, 20, 15))) return json({ ok: false, error: "Too many tries. Wait 15 minutes." }, 429);
    const body = (await request.json().catch(() => ({}))) as { code?: unknown };
    const ok = typeof body?.code === "string" && (await finishSignIn(body.code.trim()));
    return ok ? json({ ok: true }) : json({ ok: false, error: "That code didn't work. Check it, or ask for a new one." }, 401);
  } catch (err) {
    console.error("[admin] verify failed", err);
    return json({ ok: false, error: "Something went wrong. Try again." }, 503);
  }
}
