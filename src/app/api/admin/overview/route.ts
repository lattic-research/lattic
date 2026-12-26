import { MENTORS_WAITING, guarded } from "@/lib/server/admin";
import { mentorOne, mentorQuery, one, query } from "@/lib/server/db";
import { json } from "@/lib/server/security";
import { emailConnected, PRIORITY_WAITING } from "@/lib/server/email";
import { linkName, TEAM_LINKS, type TeamLink } from "@/lib/team-links";

const LIVE = "FROM lattic.students s WHERE s.removed_at IS NULL";
const DAY = "(now() AT TIME ZONE 'Asia/Kolkata')::date";
const LOCAL = "(s.created_at AT TIME ZONE 'Asia/Kolkata')::date";

export const GET = guarded(async () => {
  const group = (expr: string) => query<{ label: string; n: number }>(`SELECT ${expr} AS label, count(*)::int AS n ${LIVE} GROUP BY 1 ORDER BY 2 DESC, 1 LIMIT 12`);
  // "delhi" and "Delhi" count together, shown the way most students typed it.
  const places = (c: "city" | "school") => query(`SELECT mode() WITHIN GROUP (ORDER BY s.${c}) AS label, count(*)::int AS n ${LIVE} AND s.${c} IS NOT NULL GROUP BY lower(s.${c}) ORDER BY 2 DESC, 1 LIMIT 12`);
  const [totals, days, grades, topics, heard, cities, schools, emails, mentors, top] = await Promise.all([
    one(`SELECT count(*)::int AS total, count(*) FILTER (WHERE ${LOCAL}=${DAY})::int AS today, count(*) FILTER (WHERE ${LOCAL} > ${DAY} - 7)::int AS week,
         count(*) FILTER (WHERE s.completed_at IS NULL)::int AS unfinished, count(*) FILTER (WHERE s.referred_by IS NOT NULL)::int AS invited,
         count(*) FILTER (WHERE cardinality(s.flags)>0)::int AS flagged, count(*) FILTER (WHERE s.bounced_at IS NOT NULL)::int AS bounced,
         (SELECT count(*)::int FROM lattic.students WHERE removed_at IS NOT NULL) AS removed,
         (SELECT count(*)::int FROM (SELECT f.referred_by FROM lattic.students f JOIN lattic.students r ON r.id=f.referred_by AND r.removed_at IS NULL WHERE f.removed_at IS NULL AND f.bounced_at IS NULL GROUP BY 1 HAVING count(*)>=3) x) AS priority ${LIVE}`),
    query(`SELECT to_char(d,'YYYY-MM-DD') AS day, (SELECT count(*)::int ${LIVE} AND ${LOCAL}=d::date) AS n FROM generate_series(${DAY}-29, ${DAY}, interval '1 day') d`),
    group("CASE WHEN s.grade='Other' THEN 'Other' ELSE 'Grade '||s.grade END"),
    query(`SELECT t AS label, count(*)::int AS n FROM lattic.students s, unnest(s.topics) t WHERE s.removed_at IS NULL GROUP BY 1 ORDER BY 2 DESC, 1`),
    group("coalesce(s.heard_from,'Not answered yet')"),
    places("city"),
    places("school"),
    query("SELECT status AS label, count(*)::int AS n FROM lattic.emails WHERE kind='welcome' GROUP BY 1 ORDER BY 2 DESC"),
    mentorOne("SELECT count(*)::int AS n FROM lattic.mentor_applications"),
    query(`SELECT r.id, r.name, r.referral_code, count(*)::int AS n FROM lattic.students f JOIN lattic.students r ON r.id=f.referred_by WHERE f.removed_at IS NULL AND f.bounced_at IS NULL AND r.removed_at IS NULL GROUP BY 1,2,3 ORDER BY 4 DESC, 2 LIMIT 20`),
  ]);
  const [mentorEmails, mentorsWaiting] = await Promise.all([
    mentorQuery("SELECT status AS label, count(*)::int AS n FROM lattic.mentor_emails GROUP BY 1 ORDER BY 2 DESC"),
    mentorOne(`SELECT count(DISTINCT lower(m.email))::int AS n ${MENTORS_WAITING}`),
  ]);
  const messages = await one("SELECT count(*)::int AS n FROM lattic.contact_messages");
  const [visits, visitDays, visitSources, visitPages] = await Promise.all([
    one(`SELECT coalesce(sum(n) FILTER (WHERE day=${DAY}),0)::int AS today, coalesce(sum(n) FILTER (WHERE day > ${DAY}-7),0)::int AS week, coalesce(sum(n),0)::int AS total FROM lattic.visits`),
    query(`SELECT to_char(d,'YYYY-MM-DD') AS day, (SELECT coalesce(sum(n),0)::int FROM lattic.visits v WHERE v.day=d::date) AS n FROM generate_series(${DAY}-29, ${DAY}, interval '1 day') d`),
    query(`SELECT source AS label, sum(n)::int AS n FROM lattic.visits WHERE day > ${DAY}-30 GROUP BY 1 ORDER BY 2 DESC, 1`),
    query(`SELECT CASE page WHEN '/' THEN 'Home' ELSE initcap(substr(page,2)) END AS label, sum(n)::int AS n FROM lattic.visits WHERE day > ${DAY}-30 GROUP BY 1 ORDER BY 2 DESC, 1`),
  ]);
  const [linkJoins, linkVisits] = await Promise.all([
    query<{ k: string; n: number }>(`SELECT s.source->>'link' AS k, count(*)::int AS n ${LIVE} AND s.source ? 'link' GROUP BY 1`),
    query<{ k: string; n: number }>("SELECT source AS k, sum(n)::int AS n FROM lattic.visits GROUP BY 1"),
  ]);
  const links = (Object.keys(TEAM_LINKS) as TeamLink[]).map((k) => ({
    key: k,
    name: TEAM_LINKS[k],
    opened: linkVisits.find((r) => r.k === linkName(k))?.n ?? 0,
    joined: linkJoins.find((r) => r.k === k)?.n ?? 0,
  }));
  links.sort((a, b) => b.joined - a.joined || b.opened - a.opened);
  const problems = await one(`SELECT (SELECT count(*)::int FROM lattic.contact_messages WHERE email_status NOT IN ('sent','delivered')) AS messages,
    (SELECT count(*)::int FROM lattic.emails WHERE status IN ('failed','complained') AND created_at > now() - interval '30 days') AS emails`);
  const unsent = await one(`SELECT count(*)::int AS n ${LIVE} AND s.bounced_at IS NULL AND NOT EXISTS (SELECT 1 FROM lattic.emails e WHERE e.student_id=s.id AND e.kind='welcome' AND e.status IN ('sent','delivered','complained','bounced'))`);
  const priorityWaiting = await one(`SELECT count(*)::int AS n ${PRIORITY_WAITING}`);
  return json({ ok: true, totals, problems, priorityWaiting: priorityWaiting?.n, links, visits, visitDays, visitSources, visitPages, days, grades, topics, heard, cities, schools, emails, mentors: mentors?.n, messages: messages?.n, mentorEmails, mentorsWaiting: mentorsWaiting?.n, top, unsent: unsent?.n, emailConnected: emailConnected() });
});
