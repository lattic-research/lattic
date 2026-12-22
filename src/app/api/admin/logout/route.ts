import { guarded, signOut } from "@/lib/server/admin";
import { json } from "@/lib/server/security";

export const POST = guarded(async () => {
  await signOut();
  return json({ ok: true });
});
