import { STUDENT_SELECT, TABLES, type TableName, guarded, isTable, log, studentFilters } from "@/lib/server/admin";
import { toCsv, today, zip } from "@/lib/server/csv";
import { query } from "@/lib/server/db";
import { json } from "@/lib/server/security";

type Rows = Record<string, unknown>[];
const list = (n: TableName): Promise<Rows> => TABLES[n].read(`SELECT * FROM (${TABLES[n].sql}) x ORDER BY ${TABLES[n].order}`);
const file = (body: BodyInit, type: string, name: string) =>
  new Response(body, { headers: { "Content-Type": type, "Content-Disposition": `attachment; filename="${name}"`, "Cache-Control": "private, no-store" } });

export const GET = guarded<{ params: Promise<{ name: string }> }>(async (request, { params }) => {
  const { name } = await params;
  if (name === "everything") {
    const names = Object.keys(TABLES) as TableName[];
    const [students, ...lists] = await Promise.all([query(`${STUDENT_SELECT} ORDER BY s.created_at DESC`) as Promise<Rows>, ...names.map(list)]);
    await log("downloaded everything", null, { students: students.length });
    return file(zip([{ name: "students.csv", text: toCsv(students) }, ...names.map((n, i) => ({ name: `${n}.csv`, text: toCsv(lists[i]) }))]), "application/zip", `lattic-everything-${today()}.zip`);
  }
  let rows: Rows;
  if (name === "students") {
    const { where, values, order } = studentFilters(new URL(request.url).searchParams);
    rows = await query(`${STUDENT_SELECT} ${where} ${order}`, values);
  } else if (isTable(name)) rows = await list(name);
  else return json({ ok: false, error: "No such list." }, 404);
  await log(`downloaded ${name}`, null, { rows: rows.length });
  return file(toCsv(rows), "text/csv; charset=utf-8", `lattic-${name}-${today()}.csv`);
});
