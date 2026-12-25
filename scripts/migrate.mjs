// Prepares both databases. Runs by itself before every Vercel build ("vercel-build" in package.json).
//   student database: the one in DATABASE_URL
//   mentor database:  "lattic_mentors" on the same Neon server, created here the first time (or MENTOR_DATABASE_URL)
import { readFileSync } from "node:fs";
import pg from "pg";

const url = process.env.DATABASE_URL_UNPOOLED || process.env.POSTGRES_URL_NON_POOLING || process.env.DATABASE_URL;
if (!url) {
  console.warn("[db] DATABASE_URL is not set, so no tables were created. Sign-ups will not work until it is.");
  process.exit(0);
}
const MENTOR_DB = "lattic_mentors";
const mentorUrl = () => {
  if (process.env.MENTOR_DATABASE_URL) return process.env.MENTOR_DATABASE_URL;
  const u = new URL(url);
  u.pathname = `/${MENTOR_DB}`;
  return u.toString();
};
const open = async (connectionString) => {
  const c = new pg.Client({ connectionString, connectionTimeoutMillis: 20000 });
  await c.connect();
  return c;
};
const apply = async (client, file) => {
  await client.query("BEGIN");
  await client.query("SELECT pg_advisory_xact_lock(7215541)"); // two builds at once take turns
  await client.query(readFileSync(new URL(`../db/${file}`, import.meta.url), "utf8"));
  await client.query("COMMIT");
};

let students, mentors;
try {
  students = await open(url);
  await apply(students, "schema.sql");

  if (!process.env.MENTOR_DATABASE_URL && !(await students.query("SELECT 1 FROM pg_database WHERE datname=$1", [MENTOR_DB])).rowCount) {
    // 42P04 / 23505: another build created it a moment ago, which is fine.
    await students.query(`CREATE DATABASE ${MENTOR_DB}`).catch((err) => {
      if (!["42P04", "23505"].includes(err.code)) throw err;
    });
  }
  mentors = await open(mentorUrl());
  await apply(mentors, "mentors.sql");

  // Applications used to be saved beside the students. Move any that are still there. Each one is only taken out of the
  // old place after it is safely in the new one.
  if ((await students.query("SELECT to_regclass('lattic.mentor_applications') AS t")).rows[0].t) {
    const { rows } = await students.query("SELECT id, created_at::text AS created_at, name, email, institution, degree, field, hours, profile_url, why FROM lattic.mentor_applications");
    for (const r of rows) {
      await mentors.query(
        "INSERT INTO lattic.mentor_applications (id, created_at, name, email, institution, degree, field, hours, profile_url, why) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) ON CONFLICT (id) DO NOTHING",
        [r.id, r.created_at, r.name, r.email, r.institution, r.degree, r.field, r.hours, r.profile_url, r.why],
      );
      await students.query("DELETE FROM lattic.mentor_applications WHERE id=$1", [r.id]);
    }
    if (rows.length) console.log(`[db] moved ${rows.length} mentor application(s) to the mentor database`);
  }

  // One-time fresh start before launch: clears the test entries. The note on the visits table makes sure it runs once.
  // The dates are just after the last test entry, so anything newer is kept.
  const NOTE = "fresh start done";
  const noted = async () => (await students.query("SELECT obj_description('lattic.visits'::regclass) AS n")).rows[0].n === NOTE;
  await students.query("BEGIN");
  await students.query("SELECT pg_advisory_xact_lock(7215541)");
  if (!(await noted())) {
    const cleared = {};
    const clear = async (client, name, sql) => { cleared[name] = (await client.query(sql)).rowCount; };
    await clear(mentors, "mentors", "DELETE FROM lattic.mentor_applications WHERE created_at < '2026-12-25 17:00+05:30'");
    await clear(students, "messages", "DELETE FROM lattic.contact_messages WHERE created_at < '2026-12-25 17:00+05:30'");
    await clear(students, "students", "DELETE FROM lattic.students WHERE created_at < '2026-12-24 00:00+05:30'");
    await clear(students, "emails", "DELETE FROM lattic.emails WHERE student_id IS NULL");
    await clear(students, "activity", "DELETE FROM lattic.admin_log");
    await clear(students, "codes", "DELETE FROM lattic.admin_codes");
    await clear(students, "sessions", "DELETE FROM lattic.admin_sessions");
    await clear(students, "limits", "DELETE FROM lattic.rate_limits");
    await clear(students, "visits", "DELETE FROM lattic.visits");
    await students.query(`COMMENT ON TABLE lattic.visits IS '${NOTE}'`);
    console.log("[db] fresh start:", JSON.stringify(cleared));
  }
  await students.query("COMMIT");
  console.log("[db] student and mentor databases are ready");
} catch (err) {
  console.error("[db] could not prepare the databases:", err.message);
  process.exitCode = 1;
} finally {
  await students?.end().catch(() => {});
  await mentors?.end().catch(() => {});
}
