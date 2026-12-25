import { guarded } from "@/lib/server/admin";
import { mentorQuery, query } from "@/lib/server/db";
import { json } from "@/lib/server/security";

type Count = { label: string; n: number };
const LIVE = "FROM lattic.students s WHERE s.removed_at IS NULL";
const TODAY = "(now() AT TIME ZONE 'Asia/Kolkata')::date";

/** Full breakdowns, with nothing cut off: visitors (for the last ?days=, or 0 for all time), students, mentors and emails. */
export const GET = guarded(async (request) => {
  const wanted = Number.parseInt(new URL(request.url).searchParams.get("days") ?? "30", 10);
  const days = [7, 30, 90, 365, 0].includes(wanted) ? wanted : 30;
  const recent = days ? `day > ${TODAY} - ${days}` : "true";
  const group = (expr: string, more = "") => query<Count>(`SELECT ${expr} AS label, count(*)::int AS n ${LIVE} ${more} GROUP BY 1 ORDER BY 2 DESC, 1`);
  // "delhi" and "Delhi" count together, shown the way most students typed it.
  const typed = (c: "city" | "school") => query<Count>(`SELECT mode() WITHIN GROUP (ORDER BY s.${c}) AS label, count(*)::int AS n ${LIVE} AND s.${c} IS NOT NULL GROUP BY lower(s.${c}) ORDER BY 2 DESC, 1`);
  const mentorTyped = (c: "institution" | "field") => mentorQuery<Count>(`SELECT mode() WITHIN GROUP (ORDER BY ${c}) AS label, count(*)::int AS n FROM lattic.mentor_applications GROUP BY lower(${c}) ORDER BY 2 DESC, 1`);
  const mentorGroup = (c: "degree" | "hours") => mentorQuery<Count>(`SELECT ${c} AS label, count(*)::int AS n FROM lattic.mentor_applications GROUP BY 1 ORDER BY 2 DESC, 1`);
  const start = days ? `${TODAY} - ${days - 1}` : `LEAST((SELECT coalesce(min(day), ${TODAY}) FROM lattic.visits), ${TODAY} - 6)`;
  const [daily, sources, pages, steps, grades, topics, heard, heardOther, cities, schools, countries, links, cameFrom, degrees, fields, institutions, hours, emails, mentorEmails, who] = await Promise.all([
    query(`SELECT to_char(d,'YYYY-MM-DD') AS day, (SELECT coalesce(sum(n),0)::int FROM lattic.visits v WHERE v.day=d::date) AS n,
           (SELECT count(*)::int ${LIVE} AND (s.created_at AT TIME ZONE 'Asia/Kolkata')::date=d::date) AS joined FROM generate_series((${start})::timestamp, ${TODAY}, interval '1 day') d`),
    query<Count>(`SELECT source AS label, sum(n)::int AS n FROM lattic.visits WHERE ${recent} GROUP BY 1 ORDER BY 2 DESC, 1`),
    query<Count>(`SELECT CASE page WHEN '/' THEN 'Home' ELSE initcap(substr(page,2)) END AS label, sum(n)::int AS n FROM lattic.visits WHERE ${recent} GROUP BY 1 ORDER BY 2 DESC, 1`),
    group("CASE WHEN s.completed_at IS NULL THEN 'Stopped after step 1' ELSE 'Finished both steps' END"),
    group("CASE WHEN s.grade='Other' THEN coalesce('Other: '||s.grade_other,'Other') ELSE 'Grade '||s.grade END"),
    query<Count>("SELECT t AS label, count(*)::int AS n FROM lattic.students s, unnest(s.topics) t WHERE s.removed_at IS NULL GROUP BY 1 ORDER BY 2 DESC, 1"),
    group("coalesce(s.heard_from,'Not answered yet')"),
    group("s.heard_other", "AND s.heard_other IS NOT NULL"),
    typed("city"),
    typed("school"),
    group("s.phone_country", "AND s.phone IS NOT NULL"),
    group("s.source->>'link'", "AND s.source->>'link' IS NOT NULL"),
    group("s.source->>'referrer'", "AND s.source->>'referrer' IS NOT NULL"),
    mentorGroup("degree"),
    mentorTyped("field"),
    mentorTyped("institution"),
    mentorGroup("hours"),
    query<Count>("SELECT kind || ': ' || replace(status,'_',' ') AS label, count(*)::int AS n FROM lattic.emails GROUP BY 1 ORDER BY 2 DESC, 1"),
    mentorQuery<Count>("SELECT kind || ': ' || replace(status,'_',' ') AS label, count(*)::int AS n FROM lattic.mentor_emails GROUP BY 1 ORDER BY 2 DESC, 1"),
    query<Count>("SELECT who AS label, count(*)::int AS n FROM lattic.contact_messages GROUP BY 1 ORDER BY 2 DESC, 1"),
  ]);
  return json({ ok: true, days, daily, sources, pages, steps, grades, topics, heard, heardOther, cities, schools, countries, links, cameFrom, degrees, fields, institutions, hours, emails, mentorEmails, who });
});
