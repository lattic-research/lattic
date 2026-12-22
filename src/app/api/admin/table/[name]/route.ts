import { TABLES, guarded, isTable } from "@/lib/server/admin";
import { one, query } from "@/lib/server/db";
import { json } from "@/lib/server/security";

const PER_PAGE = 100;

export const GET = guarded<{ params: Promise<{ name: string }> }>(async (request, { params }) => {
  const { name } = await params;
  if (!isTable(name)) return json({ ok: false, error: "No such list." }, 404);
  const page = Math.max(1, Math.min(10_000, Number.parseInt(new URL(request.url).searchParams.get("page") ?? "1", 10) || 1));
  const [rows, total] = await Promise.all([
    query(`${TABLES[name]} LIMIT ${PER_PAGE} OFFSET ${(page - 1) * PER_PAGE}`),
    one<{ n: number }>(`SELECT count(*)::int AS n FROM (${TABLES[name]}) x`),
  ]);
  return json({ ok: true, rows, total: total?.n ?? 0, page, pages: Math.max(1, Math.ceil((total?.n ?? 0) / PER_PAGE)) });
});
