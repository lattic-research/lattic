import "server-only";
import { teamLink } from "@/lib/team-links";
import { parsePhoneNumberFromString, type CountryCode } from "libphonenumber-js/max";
import { one, query, transaction } from "./db";
import { newReferralCode, newToken } from "./security";
import { CODE_PATTERN, CONSENT_TEXT, cleanCode, firstName, type StudentStatus } from "@/lib/waitlist";

/** SQL for "this friend counts": not removed, and their email address is real. */
export const COUNTS = "f.removed_at IS NULL AND f.bounced_at IS NULL";

const DISPOSABLE = new Set(["mailinator.com", "guerrillamail.com", "10minutemail.com", "tempmail.com", "temp-mail.org", "yopmail.com", "trashmail.com", "sharklasers.com", "getnada.com", "dispostable.com", "maildrop.cc", "throwawaymail.com"]);

/** One inbox, one place: Gmail ignores dots and anything after a plus, so we do too. */
export function emailKey(email: string): string {
  let [local, domain] = email.toLowerCase().split("@");
  if (domain === "googlemail.com") domain = "gmail.com";
  local = local.split("+")[0] || local;
  if (domain === "gmail.com") local = local.replaceAll(".", "");
  return `${local}@${domain}`;
}

export type Source = Partial<Record<"utm_source" | "utm_medium" | "utm_campaign" | "referrer" | "link", string>>;

export function cleanSource(input: unknown): Source {
  const out: Source = {};
  if (!input || typeof input !== "object") return out;
  for (const k of ["utm_source", "utm_medium", "utm_campaign", "referrer"] as const) {
    const v = (input as Record<string, unknown>)[k];
    if (typeof v === "string" && v.trim()) out[k] = v.trim().slice(0, 120);
  }
  const link = teamLink((input as Record<string, unknown>).link);
  if (link) out.link = link;
  return out;
}

export async function inviter(code: string): Promise<{ id: string; name: string; created_at: Date; network_id: string | null } | null> {
  const c = cleanCode(code);
  if (!CODE_PATTERN.test(c)) return null;
  return one("SELECT id, name, created_at, network_id FROM lattic.students WHERE referral_code = $1 AND removed_at IS NULL", [c]);
}

type NewStudent = { name: string; email: string; grade: string; gradeOther?: string; code: string; source: Source; networkId: string; joinKey: string | null };

/** Saves step 1. Returns null for `created` when this inbox is already on the list. */
export async function createStudent(s: NewStudent) {
  const friend = s.code ? await inviter(s.code) : null;
  const key = emailKey(s.email);
  const flags: string[] = [];
  if (DISPOSABLE.has(key.split("@")[1])) flags.push("throwaway email");
  if (friend?.network_id && friend.network_id === s.networkId) flags.push("same network as inviter");
  if (friend) {
    const recent = await one<{ n: number }>("SELECT count(*)::int AS n FROM lattic.students WHERE referred_by = $1 AND created_at > now() - interval '10 minutes'", [friend.id]);
    if ((recent?.n ?? 0) >= 9) flags.push("many joins in minutes");
  }

  // A clash on the random code is very unlikely, but a retry costs nothing.
  for (let i = 0; i < 5; i++) {
    const row = await one<{ id: string; page_token: string }>(
      `INSERT INTO lattic.students (name, email, email_key, grade, grade_other, consent_text, referral_code, referred_by, referred_code, heard_from, page_token, source, network_id, flags, join_key)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15)
       ON CONFLICT DO NOTHING RETURNING id, page_token`,
      [s.name, s.email, key, s.grade, s.grade === "Other" ? s.gradeOther : null, CONSENT_TEXT, newReferralCode(), friend?.id ?? null, s.code || null, friend ? "Friend" : null, newToken(), s.source, s.networkId, flags, s.joinKey],
    );
    if (row) return { created: row, existing: null };
    const existing = await one<{ id: string; removed_at: Date | null; page_token: string; join_key: string | null }>("SELECT id, removed_at, page_token, join_key FROM lattic.students WHERE email_key = $1", [key]);
    if (existing) return { created: null, existing };
  }
  throw new Error("could not create a unique referral code");
}

type Row = {
  id: string; name: string; email: string; grade: string; grade_other: string | null; referral_code: string; completed_at: Date | null;
  created_at: Date; bounced_at: Date | null; referred_by: string | null; inviter_name: string | null; friends: number; email_status: string | null;
};

const validToken = (t: string) => /^[\w-]{32}$/.test(t);

export async function byToken(token: string): Promise<Row | null> {
  if (!validToken(token)) return null;
  return one<Row>(
    `SELECT s.id, s.name, s.email, s.grade, s.grade_other, s.referral_code, s.completed_at, s.created_at, s.bounced_at, s.referred_by,
            i.name AS inviter_name,
            (SELECT count(*)::int FROM lattic.students f WHERE f.referred_by = s.id AND ${COUNTS}) AS friends,
            (SELECT e.status FROM lattic.emails e WHERE e.student_id = s.id AND e.kind = 'welcome' ORDER BY e.created_at DESC LIMIT 1) AS email_status
     FROM lattic.students s LEFT JOIN lattic.students i ON i.id = s.referred_by
     WHERE s.page_token = $1 AND s.removed_at IS NULL`,
    [token],
  );
}

export function toStatus(r: Row): StudentStatus {
  const e = r.email_status;
  return {
    name: firstName(r.name),
    email: r.email,
    grade: r.grade,
    code: r.referral_code,
    friends: r.friends,
    invitedBy: r.inviter_name ? firstName(r.inviter_name) : null,
    complete: r.completed_at !== null,
    emailStatus: r.bounced_at ? "bounced" : e === "sent" || e === "delivered" || e === "complained" ? "sent" : e === "not_connected" ? "not_connected" : e === "failed" ? "problem" : "sending",
  };
}

/** Phone is optional, but if it is there it must be a real number for that country. */
export function parsePhone(phone: string | undefined, country: string): { ok: true; value: string | null; country: string | null } | { ok: false } {
  if (!phone) return { ok: true, value: null, country: null };
  const p = parsePhoneNumberFromString(phone, country as CountryCode);
  // Landlines are refused where the country tells them apart.
  return p?.isValid() && p.getType() !== "FIXED_LINE" ? { ok: true, value: p.number, country: p.country ?? country } : { ok: false };
}

type StepTwo = { city: string; school: string; topics: string[]; question?: string; phone: string | null; phoneCountry: string | null; heardFrom: string; heardOther?: string; code?: string };

export async function saveStepTwo(student: Row, d: StepTwo): Promise<{ ok: true } | { ok: false; error: string }> {
  let friend: Awaited<ReturnType<typeof inviter>> = null;
  if (!student.referred_by && d.code) {
    friend = await inviter(d.code);
    if (!friend) return { ok: false, error: "We can't find that code. Check it, or leave this empty." };
    if (friend.id === student.id) return { ok: false, error: "That's your own code. Leave this empty." };
    // Stops two friends from each counting the other.
    if (friend.created_at > student.created_at) return { ok: false, error: "That friend joined after you, so their code won't work here." };
  }
  await query(
    `UPDATE lattic.students SET city=$2, school=$3, topics=$4, question=$5, phone=$6, phone_country=$7,
       heard_from = CASE WHEN referred_by IS NOT NULL THEN 'Friend' ELSE $8 END, heard_other=$9,
       referred_by = COALESCE(referred_by, $10), referred_code = CASE WHEN $10::uuid IS NULL THEN referred_code ELSE $11 END,
       completed_at = COALESCE(completed_at, now()), updated_at = now()
     WHERE id=$1`,
    [student.id, d.city, d.school, d.topics, d.question || null, d.phone, d.phoneCountry, friend ? "Friend" : d.heardFrom, d.heardFrom === "Other" ? d.heardOther : null, friend?.id ?? null, d.code ? cleanCode(d.code) : null],
  );
  return { ok: true };
}

export async function changeEmail(id: string, email: string): Promise<boolean> {
  try {
    await query("UPDATE lattic.students SET email=$2, email_key=$3, bounced_at=NULL, updated_at=now() WHERE id=$1", [id, email, emailKey(email)]);
    return true;
  } catch (err) {
    if ((err as { code?: string }).code === "23505") return false;
    throw err;
  }
}

/** The student asked to leave: their details are deleted, not hidden. */
export async function deleteStudent(id: string) {
  await transaction(async (c) => {
    await c.query("DELETE FROM lattic.students WHERE id = $1", [id]);
    await c.query("INSERT INTO lattic.admin_log (action, detail) VALUES ('student removed themselves', '{}')");
  });
}
