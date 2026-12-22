import { STUDENT_SELECT, guarded, studentFilters } from "@/lib/server/admin";
import { one, query } from "@/lib/server/db";
import { json } from "@/lib/server/security";

const PER_PAGE = 50;

export const GET = guarded(async (request) => {
  const params = new URL(request.url).searchParams;
  const { where, values, order } = studentFilters(params);
  const page = Math.max(1, Math.min(10_000, Number.parseInt(params.get("page") ?? "1", 10) || 1));
  const [rows, total] = await Promise.all([
    query(`${STUDENT_SELECT} ${where} ${order}, s.id LIMIT ${PER_PAGE} OFFSET ${(page - 1) * PER_PAGE}`, values),
    one<{ n: number }>(`SELECT count(*)::int AS n FROM (${STUDENT_SELECT} ${where}) x`, values),
  ]);
  return json({ ok: true, rows, total: total?.n ?? 0, page, pages: Math.max(1, Math.ceil((total?.n ?? 0) / PER_PAGE)) });
});
