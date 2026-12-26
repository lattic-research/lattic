import "server-only";
import { cookies } from "next/headers";
import { connection } from "next/server";
import { mentorQuery, one, query } from "./db";
import { json, newSixDigitCode, newToken, sameOrigin, sha256 } from "./security";
import { emailConnected, sendAdminCode } from "./email";
import { GRADES, TOPICS } from "@/lib/waitlist";
import { linkName, TEAM_LINKS, type TeamLink } from "@/lib/team-links";

/** The only address that can open the admin page. On purpose this is in the code, not a setting. */
export const ADMIN_EMAIL = "research.lattic@gmail.com";
const SESSION = "lattic_admin";
const ATTEMPT = "lattic_admin_attempt";
const cookie = (maxAge: number) => ({ httpOnly: true, sameSite: "strict" as const, secure: process.env.NODE_ENV === "production", path: "/", maxAge });

export async function startSignIn(email: string): Promise<{ ok: true } | { ok: false; error: string }> {
  if (!emailConnected() && process.env.NODE_ENV === "production") return { ok: false, error: "Email isn't connected yet, so codes can't be sent. Add RESEND_API_KEY in Vercel first." };
  const attempt = newToken();
  // The code only works in the browser that asked for it.
  (await cookies()).set(ATTEMPT, attempt, cookie(600));
  // Same answer for every address, so the page doesn't reveal which one is the admin.
  if (email.trim().toLowerCase() !== ADMIN_EMAIL) return { ok: true };
  const code = newSixDigitCode();
  await query("DELETE FROM lattic.admin_codes WHERE expires_at < now()");
  await query("INSERT INTO lattic.admin_codes (id, code_hash, expires_at) VALUES ($1,$2, now() + interval '10 minutes')", [sha256(attempt), sha256(`${attempt}:${code}`)]);
  if (!emailConnected()) {
    console.info(`[admin] development code: ${code}`);
    return { ok: true };
  }
  const r = await sendAdminCode(ADMIN_EMAIL, code);
  return r.status === "sent" ? { ok: true } : { ok: false, error: "The code couldn't be sent. Check Resend, then try again." };
}

export async function finishSignIn(code: string): Promise<boolean> {
  const jar = await cookies();
  const attempt = jar.get(ATTEMPT)?.value;
  if (!attempt || !/^\d{6}$/.test(code)) return false;
  // Counting the try and checking it happen together, so many tries at once can't slip past the limit.
  const row = await one<{ code_hash: string }>("UPDATE lattic.admin_codes SET attempts = attempts + 1 WHERE id=$1 AND expires_at > now() AND attempts < 5 RETURNING code_hash", [sha256(attempt)]);
  if (!row || row.code_hash !== sha256(`${attempt}:${code}`)) return false;
  await query("DELETE FROM lattic.admin_codes WHERE id=$1", [sha256(attempt)]);
  await query("DELETE FROM lattic.admin_sessions WHERE expires_at < now()");
  const session = newToken();
  await query("INSERT INTO lattic.admin_sessions (id, expires_at) VALUES ($1, now() + interval '12 hours')", [sha256(session)]);
  jar.delete(ATTEMPT);
  jar.set(SESSION, session, cookie(12 * 3600));
  await log("signed in");
  return true;
}

export async function signOut() {
  const jar = await cookies();
  const s = jar.get(SESSION)?.value;
  if (s) await query("DELETE FROM lattic.admin_sessions WHERE id=$1", [sha256(s)]);
  jar.delete(SESSION);
}

async function signedIn(): Promise<boolean> {
  const s = (await cookies()).get(SESSION)?.value;
  return Boolean(s && (await one("SELECT 1 AS x FROM lattic.admin_sessions WHERE id=$1 AND expires_at > now()", [sha256(s)])));
}

/** Wraps every admin route: no valid session, no data. */
export function guarded<C>(fn: (request: Request, ctx: C) => Promise<Response>) {
  return async (request: Request, ctx: C): Promise<Response> => {
    await connection(); // always answered live, never prepared at build time
    try {
      if (request.method !== "GET" && !sameOrigin(request)) return json({ ok: false, error: "Not allowed." }, 403);
      if (!(await signedIn())) return json({ ok: false, signedOut: true, error: "Sign in again." }, 401);
      return await fn(request, ctx);
    } catch (err) {
      console.error("[admin]", err);
      return json({ ok: false, error: "Something went wrong. Try again." }, 500);
    }
  };
}

export async function log(action: string, studentId: string | null = null, detail: Record<string, unknown> = {}) {
  await query("INSERT INTO lattic.admin_log (action, student_id, detail) VALUES ($1,$2,$3)", [action, studentId, detail]);
}

/* ---------- Student list: shared by the page and the download ---------- */

/** Every column we hold, except the secret page link. */
export const STUDENT_SELECT = `
  SELECT s.id, s.created_at, s.updated_at, s.completed_at, s.name, s.email, s.grade, s.grade_other, s.city, s.school, s.topics, s.question,
         s.phone_country, s.phone, s.heard_from, s.heard_other, s.referral_code, s.referred_by, s.referred_code, i.name AS invited_by,
         i.referral_code AS invited_by_code, coalesce(fr.n, 0)::int AS friends, s.source->>'link' AS team_link, s.source->>'referrer' AS came_from, s.consent_text, s.consent_at, s.source, s.network_id, s.flags,
         s.bounced_at, s.removed_at, s.admin_note,
         (SELECT e.status FROM lattic.emails e WHERE e.student_id=s.id AND e.kind='welcome' ORDER BY e.created_at DESC LIMIT 1) AS email_status
  FROM lattic.students s
  LEFT JOIN lattic.students i ON i.id = s.referred_by
  LEFT JOIN (SELECT f.referred_by, count(*) AS n FROM lattic.students f WHERE f.referred_by IS NOT NULL AND f.removed_at IS NULL AND f.bounced_at IS NULL GROUP BY 1) fr ON fr.referred_by = s.id`;

const SORTS: Record<string, string> = { newest: "s.created_at DESC", oldest: "s.created_at ASC", friends: "coalesce(fr.n,0) DESC, s.created_at ASC", name: "lower(s.name) ASC" };

export function studentFilters(params: URLSearchParams) {
  const where: string[] = [];
  const values: unknown[] = [];
  const add = (sql: string, v: unknown) => {
    values.push(v);
    where.push(sql.replaceAll("?", `$${values.length}`));
  };
  const q = params.get("q")?.trim();
  if (q) add("(s.name ILIKE ? OR s.email ILIKE ? OR s.phone ILIKE ? OR s.school ILIKE ? OR s.city ILIKE ? OR s.referral_code ILIKE ? OR s.question ILIKE ?)", `%${q.replace(/[\\%_]/g, "\\$&")}%`);
  if (params.get("grade")) add("s.grade = ?", params.get("grade"));
  if (params.get("topic")) add("? = ANY(s.topics)", params.get("topic"));
  if (params.get("heard")) add("s.heard_from = ?", params.get("heard"));
  if (params.get("link")) add("s.source->>'link' = ?", params.get("link"));
  if (params.get("city")) add("lower(s.city) = lower(?)", params.get("city"));
  if (params.get("school")) add("lower(s.school) = lower(?)", params.get("school"));
  const status = params.get("status");
  const states: Record<string, string> = {
    unfinished: "s.completed_at IS NULL",
    finished: "s.completed_at IS NOT NULL",
    priority: "coalesce(fr.n,0) >= 3",
    invited: "s.referred_by IS NOT NULL",
    flagged: "cardinality(s.flags) > 0",
    bounced: "s.bounced_at IS NOT NULL",
  };
  if (status && states[status]) where.push(states[status]);
  if (status === "removed") where.push("s.removed_at IS NOT NULL");
  else if (status !== "all") where.push("s.removed_at IS NULL");
  return { where: where.length ? `WHERE ${where.join(" AND ")}` : "", values, order: `ORDER BY ${SORTS[params.get("sort") ?? ""] ?? SORTS.newest}` };
}

/** One row per team link, including the ones nobody has used yet. The names come from our own code, never from a visitor. */
const LINK_ROWS = (Object.keys(TEAM_LINKS) as TeamLink[]).map((k) => `('${k}','${linkName(k).replaceAll("'", "''")}')`).join(",");
const TOPIC_ROWS = TOPICS.map((t) => `('${t.replaceAll("'", "''")}')`).join(",");
const GRADE_COLUMNS = GRADES.map((g) => `count(s.id) FILTER (WHERE s.grade='${g}')::int AS ${g === "Other" ? "other_grade" : `grade_${g}`}`).join(", ");
const COUNTS = "f.removed_at IS NULL AND f.bounced_at IS NULL";

/**
 * Every list on the admin page, apart from the students themselves. Each can be searched and downloaded.
 * `order` uses the names of the columns in `sql`.
 */
export const TABLES = {
  "team-links": {
    read: query,
    order: "joined DESC, opened DESC, link",
    sql: `SELECT 'lattic.in/' || l.k AS link, coalesce(v.n,0)::int AS opened, coalesce(j.joined,0)::int AS joined, coalesce(j.finished,0)::int AS finished_both_steps,
          CASE WHEN coalesce(v.n,0) > 0 THEN round(100.0 * coalesce(j.joined,0) / v.n)::int || '%' END AS joined_out_of_opened, v.last_day AS last_opened, j.last_at AS last_joined_at
          FROM (VALUES ${LINK_ROWS}) l(k, label)
          LEFT JOIN (SELECT source, sum(n) AS n, to_char(max(day),'DD Mon YYYY') AS last_day FROM lattic.visits GROUP BY 1) v ON v.source = l.label
          LEFT JOIN (SELECT source->>'link' AS k, count(*) AS joined, count(completed_at) AS finished, max(created_at) AS last_at FROM lattic.students WHERE removed_at IS NULL GROUP BY 1) j ON j.k = l.k`,
  },
  visits: { read: query, order: "date DESC, visits DESC, first_page", sql: "SELECT to_char(day,'YYYY-MM-DD') AS date, CASE page WHEN '/' THEN 'Home' ELSE initcap(substr(page,2)) END AS first_page, source AS came_from, n AS visits FROM lattic.visits" },
  inviters: {
    read: query,
    order: "friends_who_count DESC, name",
    sql: `SELECT r.name, r.email, r.referral_code AS invite_code, count(*) FILTER (WHERE ${COUNTS})::int AS friends_who_count, count(*)::int AS everyone_who_joined,
          CASE WHEN count(*) FILTER (WHERE ${COUNTS}) >= 3 THEN 'Yes' ELSE 'No' END AS priority_access, max(f.created_at) AS last_friend_joined_at, r.id AS student_id
          FROM lattic.students f JOIN lattic.students r ON r.id = f.referred_by WHERE r.removed_at IS NULL GROUP BY r.id`,
  },
  invites: {
    read: query,
    order: "created_at DESC",
    sql: `SELECT f.created_at, f.name AS new_student, f.email AS new_student_email, r.name AS invited_by, r.email AS invited_by_email, r.referral_code AS invite_code,
          CASE WHEN ${COUNTS} THEN 'Yes' WHEN f.removed_at IS NOT NULL THEN 'No, removed' ELSE 'No, email bounced' END AS counts, f.flags, f.id AS student_id
          FROM lattic.students f JOIN lattic.students r ON r.id = f.referred_by`,
  },
  // A student who picked 3 topics counts once in each of the 3, so the totals add up to more than the number of students.
  topics: {
    read: query,
    order: "students DESC, topic",
    sql: `SELECT t.topic, count(s.id)::int AS students,
          coalesce(round(100.0 * count(s.id) / nullif((SELECT count(*) FROM lattic.students a WHERE a.removed_at IS NULL AND cardinality(a.topics) > 0), 0))::int, 0) || '%' AS share_of_students, ${GRADE_COLUMNS}
          FROM (VALUES ${TOPIC_ROWS}) t(topic) LEFT JOIN lattic.students s ON t.topic = ANY(s.topics) AND s.removed_at IS NULL GROUP BY t.topic`,
  },
  "topic-entries": {
    read: query,
    order: "topic, joined_at DESC, name",
    sql: `SELECT t.topic, s.name, CASE s.grade WHEN 'Other' THEN s.grade_other ELSE 'Grade ' || s.grade END AS grade, s.school, s.city, s.email, s.created_at AS joined_at, s.id AS student_id
          FROM lattic.students s CROSS JOIN LATERAL unnest(s.topics) t(topic) WHERE s.removed_at IS NULL`,
  },
  questions: { read: query, order: "created_at DESC", sql: "SELECT s.question, s.topics, s.name, CASE s.grade WHEN 'Other' THEN s.grade_other ELSE 'Grade ' || s.grade END AS grade, s.school, s.city, s.email, s.created_at, s.id AS student_id FROM lattic.students s WHERE s.question IS NOT NULL AND s.removed_at IS NULL" },
  mentors: {
    read: mentorQuery,
    order: "created_at DESC",
    sql: `SELECT m.created_at, m.name, m.email, m.institution, m.degree, m.field, m.hours, m.profile_url, m.why, m.commit_text AS agreed_to,
          (SELECT e.status FROM lattic.mentor_emails e WHERE lower(e.to_email)=lower(m.email) ORDER BY e.created_at DESC LIMIT 1) AS email_status, m.bounced_at, m.id
          FROM lattic.mentor_applications m`,
  },
  messages: { read: query, order: "created_at DESC", sql: "SELECT created_at, name, email, who, message, email_status, id FROM lattic.contact_messages" },
  emails: { read: query, order: "created_at DESC", sql: "SELECT e.created_at, e.kind, e.status, e.to_email, s.name AS student, e.subject, e.error, e.updated_at, e.provider_id, e.student_id FROM lattic.emails e LEFT JOIN lattic.students s ON s.id=e.student_id" },
  "mentor-emails": { read: mentorQuery, order: "created_at DESC", sql: "SELECT e.created_at, e.kind, e.status, e.to_email, m.name AS mentor, e.subject, e.error, e.updated_at, e.provider_id, e.mentor_id FROM lattic.mentor_emails e JOIN lattic.mentor_applications m ON m.id=e.mentor_id" },
  activity: { read: query, order: "at DESC", sql: "SELECT l.at, l.action, s.name AS student, l.detail, l.student_id FROM lattic.admin_log l LEFT JOIN lattic.students s ON s.id=l.student_id" },
} as const;

/** Mentors who never got their confirmation email. */
export const MENTORS_WAITING = `FROM lattic.mentor_applications m WHERE m.bounced_at IS NULL
  AND NOT EXISTS (SELECT 1 FROM lattic.mentor_emails e WHERE lower(e.to_email)=lower(m.email) AND e.status IN ('sent','delivered','complained','bounced'))`;
export type TableName = keyof typeof TABLES;
export const isTable = (n: string): n is TableName => Object.hasOwn(TABLES, n);
