import { TABLES, guarded, isTable } from "@/lib/server/admin";
import { json } from "@/lib/server/security";

const PER_PAGE = 100;

export const GET = guarded<{ params: Promise<{ name: string }> }>(async (request, { params }) => {
  const { name } = await params;
  if (!isTable(name)) return json({ ok: false, error: "No such list." }, 404);
  const search = new URL(request.url).searchParams;
  const page = Math.max(1, Math.min(10_000, Number.parseInt(search.get("page") ?? "1", 10) || 1));
  const { read, sql, order } = TABLES[name];
  // Search looks through every column of the list at once.
  const q = search.get("q")?.trim().slice(0, 100);
  const from = `FROM (${sql}) x${q ? " WHERE x::text ILIKE $1" : ""}`;
  const values = q ? [`%${q.replace(/[\\%_]/g, "\\$&")}%`] : [];
  const [rows, [total]] = await Promise.all([
    read(`SELECT * ${from} ORDER BY ${order} LIMIT ${PER_PAGE} OFFSET ${(page - 1) * PER_PAGE}`, values),
    read<{ n: number }>(`SELECT count(*)::int AS n ${from}`, values),
  ]);
  return json({ ok: true, rows, total: total?.n ?? 0, page, pages: Math.max(1, Math.ceil((total?.n ?? 0) / PER_PAGE)) });
});
