import { query } from "@/lib/server/db";
import { sameOrigin } from "@/lib/server/security";
import { COUNTED_PAGES, sourceName } from "@/lib/visits";

const done = () => new Response(null, { status: 204 });
const BOT = /bot|crawl|spider|preview|headless|lighthouse|facebookexternalhit|whatsapp\//i;

/** Adds one to today's total. Saves the day, the page and the kind of site they came from, and nothing about the person. */
export async function POST(request: Request) {
  if (!sameOrigin(request) || BOT.test(request.headers.get("user-agent") ?? "")) return done();
  const body = (await request.json().catch(() => null)) as { page?: unknown; host?: unknown; tag?: unknown; invite?: unknown; link?: unknown } | null;
  const page = COUNTED_PAGES.find((p) => p === body?.page);
  if (!body || !page) return done();
  try {
    await query(
      "INSERT INTO lattic.visits (day, page, source) VALUES ((now() AT TIME ZONE 'Asia/Kolkata')::date, $1, $2) ON CONFLICT (day, page, source) DO UPDATE SET n = lattic.visits.n + 1",
      [page, sourceName(body)],
    );
  } catch (err) {
    console.error("[visit] not counted", err);
  }
  return done();
}
