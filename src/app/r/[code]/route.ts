import { cleanCode } from "@/lib/waitlist";

/** Short invite links: /r/K7M2QX opens the waitlist with that code already filled in. */
export async function GET(_request: Request, { params }: { params: Promise<{ code: string }> }) {
  const code = cleanCode((await params).code);
  return new Response(null, { status: 307, headers: { Location: code ? `/waitlist?ref=${code}` : "/waitlist", "Cache-Control": "public, max-age=300" } });
}
