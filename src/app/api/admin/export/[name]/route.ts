import { STUDENT_SELECT, TABLES, guarded, isTable, log, studentFilters } from "@/lib/server/admin";
import { query } from "@/lib/server/db";
import { json } from "@/lib/server/security";

/** One spreadsheet cell. Text that Excel could run as a formula is made harmless. */
function cell(v: unknown): string {
  let s = v === null || v === undefined ? "" : v instanceof Date ? v.toLocaleString("sv-SE", { timeZone: "Asia/Kolkata" }) : Array.isArray(v) ? v.join("; ") : typeof v === "object" ? (Object.keys(v).length ? JSON.stringify(v) : "") : String(v);
  if (/^\+\d+$/.test(s)) s = `(${s})`; // a phone number: keeps Excel from turning it into 9.19E+11
  else if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return /[",\n\r;]/.test(s) ? `"${s.replaceAll('"', '""')}"` : s;
}

export const GET = guarded<{ params: Promise<{ name: string }> }>(async (request, { params }) => {
  const { name } = await params;
  let rows: Record<string, unknown>[];
  if (name === "students") {
    const { where, values, order } = studentFilters(new URL(request.url).searchParams);
    rows = await query(`${STUDENT_SELECT} ${where} ${order}`, values);
  } else if (isTable(name)) rows = await TABLES[name].read(TABLES[name].sql);
  else return json({ ok: false, error: "No such list." }, 404);
  await log(`downloaded ${name}`, null, { rows: rows.length });
  const cols = rows.length ? Object.keys(rows[0]) : ["empty"];
  const csv = [cols.join(","), ...rows.map((r) => cols.map((c) => cell(r[c])).join(","))].join("\r\n");
  const day = new Date().toLocaleDateString("sv-SE", { timeZone: "Asia/Kolkata" });
  // The first character tells Excel this is UTF-8, so names in any script show correctly.
  return new Response(`\uFEFF${csv}`, { headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="lattic-${name}-${day}.csv"`, "Cache-Control": "private, no-store" } });
});
