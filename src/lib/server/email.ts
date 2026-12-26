import "server-only";
import { mentorOne, mentorQuery, one, query, transaction } from "./db";
import { COUNTS } from "./students";
import { FRIENDS_FOR_PRIORITY, firstName } from "@/lib/waitlist";

/**
 * Email, through Resend. Needs two settings in Vercel:
 *   RESEND_API_KEY  the key from resend.com
 *   EMAIL_FROM      for example: Lattic <support@yourdomain>
 * Until the key is there, sign-ups still save, and each welcome email is recorded as "not_connected" so the admin
 * page can send it later.
 */
export const REPLY_TO = "research.lattic@gmail.com";
const FROM = () => process.env.EMAIL_FROM || "Lattic <onboarding@resend.dev>";
export const emailConnected = () => Boolean(process.env.RESEND_API_KEY);

export function siteUrl(): string {
  const v = process.env.NEXT_PUBLIC_SITE_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL && `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`) || "http://localhost:3000";
  return v.replace(/\/$/, "");
}

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

type Message = { replyTo?: string; to: string; subject: string; text: string; html: string };
type Result = { status: "sent"; id: string } | { status: "failed"; error: string } | { status: "not_connected" };

async function deliver(m: Message, idempotencyKey?: string): Promise<Result> {
  if (!emailConnected()) return { status: "not_connected" };
  try {
    const res = await fetch(`${process.env.RESEND_API_URL || "https://api.resend.com"}/emails`, {
      method: "POST",
      signal: AbortSignal.timeout(10_000),
      headers: {
        Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
        "Content-Type": "application/json",
        ...(idempotencyKey ? { "Idempotency-Key": idempotencyKey } : {}),
      },
      body: JSON.stringify({ from: FROM(), to: [m.to], reply_to: m.replyTo ?? REPLY_TO, subject: m.subject, text: m.text, html: m.html }),
    });
    const body = (await res.json().catch(() => ({}))) as { id?: string; message?: string };
    if (res.ok && body.id) return { status: "sent", id: body.id };
    return { status: "failed", error: (body.message ?? `Resend answered ${res.status}`).slice(0, 300) };
  } catch (err) {
    return { status: "failed", error: err instanceof Error ? err.message.slice(0, 300) : "unknown error" };
  }
}

/** One look for every email: dark card, apricot button, readable with images off. */
function layout(title: string, blocks: string[]) {
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><meta name="color-scheme" content="dark"><title>${esc(title)}</title></head>
<body style="margin:0;background:#0c0d10;padding:24px 12px;font-family:-apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif">
<table role="presentation" width="100%" cellspacing="0" cellpadding="0"><tr><td align="center">
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:520px;background:#15171c;border:1px solid #2a2e37;border-radius:20px">
<tr><td style="padding:32px 28px;color:#d4d5d9;font-size:16px;line-height:1.6">
<p style="margin:0 0 24px"><a href="${esc(siteUrl())}" style="text-decoration:none"><img src="${esc(siteUrl())}/email-logo.png" width="156" height="44" alt="LATTIC" style="display:block;border:0;letter-spacing:.28em;font-size:14px;color:#f4f1ec"></a></p>
<h1 style="margin:0 0 16px;font-family:Georgia,serif;font-weight:400;font-size:28px;line-height:1.2;color:#f4f1ec">${esc(title)}</h1>
${blocks.join("\n")}
</td></tr></table></td></tr></table></body></html>`;
}
const p = (html: string) => `<p style="margin:0 0 16px">${html}</p>`;
const small = (html: string) => `<p style="margin:0 0 10px;font-size:13px;color:#a4a7af">${html}</p>`;
const button = (href: string, label: string) => `<p style="margin:24px 0"><a href="${esc(href)}" style="display:inline-block;background:#ffb088;color:#0c0d10;text-decoration:none;font-weight:600;padding:14px 22px;border-radius:12px">${esc(label)}</a></p>`;

export function welcomeMessage(s: { name: string; email: string; grade: string; referral_code: string; page_token: string }): Message {
  const first = firstName(s.name);
  const page = `${siteUrl()}/my/${s.page_token}`;
  const invite = `${siteUrl()}/r/${s.referral_code}`;
  const twelve = s.grade === "12" ? "You'll have finished school by April, so we'll also tell you about other ways to join." : "";
  const next = "Applications open in January, and waitlist students apply before the public. Your early link will come by email. If this landed in spam, mark it as safe so you don't miss it.";
  const friends = `Invite ${FRIENDS_FOR_PRIORITY} friends and you'll get priority access: you apply before the rest of the waitlist. Invites change when you can apply, not who gets a seat.`;
  return {
    to: s.email,
    subject: `${first}, you've got early access to Lattic`,
    text: [`Hi ${first},`, "You're in early. Seats in our first cohort are limited.", next, twelve, friends, `Your invite link: ${invite}`, `Your page, with your friend count: ${page}`, "Under 18? Show this email to your parent or guardian.", "Team Lattic", `Didn't sign up? Remove yourself here: ${page}#remove`].filter(Boolean).join("\n\n"),
    html: layout(`You're in early, ${first}.`, [
      p("Seats in our first cohort are limited."),
      p(esc(next)),
      twelve ? p(esc(twelve)) : "",
      p(esc(friends)),
      button(page, "Invite friends"),
      p(`Your link: <a href="${esc(invite)}" style="color:#ffb088">${esc(invite.replace(/^https?:\/\//, ""))}</a>`),
      small("The button opens your own page. Keep it private, because anyone with that link can see it."),
      small("Under 18? Show this email to your parent or guardian."),
      small(`Questions? Just reply. Didn't sign up? <a href="${esc(page)}#remove" style="color:#a4a7af">Remove me</a>`),
    ]),
  };
}

/** Sends the welcome email and records exactly what happened. Never throws. */
export async function sendWelcome(studentId: string): Promise<string> {
  try {
    const s = await one<{ name: string; email: string; grade: string; referral_code: string; page_token: string }>(
      "SELECT name, email, grade, referral_code, page_token FROM lattic.students WHERE id=$1 AND removed_at IS NULL",
      [studentId],
    );
    if (!s) return "failed";
    const m = welcomeMessage(s);
    const row = await one<{ id: string }>("INSERT INTO lattic.emails (student_id, kind, to_email, subject, status) VALUES ($1,'welcome',$2,$3,'sending') RETURNING id", [studentId, m.to, m.subject]);
    const r = await deliver(m, row!.id);
    await query("UPDATE lattic.emails SET status=$2, provider_id=$3, error=$4, updated_at=now() WHERE id=$1", [row!.id, r.status, r.status === "sent" ? r.id : null, r.status === "failed" ? r.error : null]);
    return r.status;
  } catch (err) {
    console.error("[email] welcome failed", err);
    return "failed";
  }
}

/** Students with 3 friends who haven't had their priority email. One that is still being sent isn't waiting. */
export const PRIORITY_WAITING = `FROM lattic.students s WHERE s.removed_at IS NULL AND s.bounced_at IS NULL
  AND (SELECT count(*) FROM lattic.students f WHERE f.referred_by=s.id AND ${COUNTS}) >= ${FRIENDS_FOR_PRIORITY}
  AND NOT EXISTS (SELECT 1 FROM lattic.emails e WHERE e.student_id=s.id AND e.kind='priority access'
    AND (e.status IN ('sent','delivered','complained','bounced') OR (e.status='sending' AND e.created_at > now() - interval '10 minutes')))`;

export function priorityMessage(s: { name: string; email: string; grade: string; referral_code: string; page_token: string }): Message {
  const first = firstName(s.name);
  const page = `${siteUrl()}/my/${s.page_token}`;
  const invite = `${siteUrl()}/r/${s.referral_code}`;
  const thanks = `${FRIENDS_FOR_PRIORITY} friends joined Lattic with your link. Thank you for sharing it.`;
  const what = "When applications open in January, you can apply before the rest of the waitlist. We'll email your priority link to this address, so keep an eye on your inbox.";
  const twelve = s.grade === "12" ? "You'll have finished school by April, so we'll also tell you about other ways to join." : "";
  const now = "Until then, write down the question you can't stop thinking about. A rough version is fine.";
  const more = "Know someone else with a question they can't let go of? Send them your link too. Every friend who joins the waitlist can apply before the public, so you're giving them a head start.";
  return {
    to: s.email,
    subject: `${first}, you've unlocked priority access`,
    text: [`Hi ${first},`, thanks, what, twelve, now, `Don't stop at ${FRIENDS_FOR_PRIORITY}. ${more}`, `Your invite link: ${invite}`, `Your page: ${page}`, "Under 18? Show this email to your parent or guardian.", "Team Lattic", `Don't want to be on the list? Remove yourself here: ${page}#remove`].filter(Boolean).join("\n\n"),
    html: layout(`Priority access unlocked, ${first}.`, [
      p(esc(thanks)),
      p(`<strong style="color:#f4f1ec">${esc(what)}</strong>`),
      twelve ? p(esc(twelve)) : "",
      p(esc(now)),
      `<h2 style="margin:28px 0 10px;font-family:Georgia,serif;font-weight:400;font-size:22px;line-height:1.25;color:#ffb088">Don't stop at ${FRIENDS_FOR_PRIORITY}.</h2>`,
      p(esc(more)),
      button(page, "Invite more friends"),
      p(`Your link: <a href="${esc(invite)}" style="color:#ffb088">${esc(invite.replace(/^https?:\/\//, ""))}</a>`),
      small("The button opens your own page. Keep it private, because anyone with that link can see it."),
      small("Under 18? Show this email to your parent or guardian."),
      small(`Questions? Just reply. Don't want to be on the list? <a href="${esc(page)}#remove" style="color:#a4a7af">Remove me</a>`),
    ]),
  };
}

/** Sends the priority email if this student has 3 friends and hasn't had it yet. Each student gets it once. Never throws. */
export async function sendPriority(studentId: string): Promise<string> {
  try {
    const claimed = await transaction(async (c) => {
      // Two friends can join at the same moment. The lock makes the second one wait, and then find the email already there.
      await c.query("SELECT 1 FROM lattic.students WHERE id=$1 FOR UPDATE", [studentId]);
      const s = (await c.query<{ name: string; email: string; grade: string; referral_code: string; page_token: string }>(`SELECT s.name, s.email, s.grade, s.referral_code, s.page_token ${PRIORITY_WAITING} AND s.id=$1`, [studentId])).rows[0];
      if (!s) return null;
      const m = priorityMessage(s);
      const id = (await c.query<{ id: string }>("INSERT INTO lattic.emails (student_id, kind, to_email, subject, status) VALUES ($1,'priority access',$2,$3,'sending') RETURNING id", [studentId, m.to, m.subject])).rows[0].id;
      return { m, id };
    });
    if (!claimed) return "not needed";
    const r = await deliver(claimed.m, claimed.id);
    await query("UPDATE lattic.emails SET status=$2, provider_id=$3, error=$4, updated_at=now() WHERE id=$1", [claimed.id, r.status, r.status === "sent" ? r.id : null, r.status === "failed" ? r.error : null]);
    return r.status;
  } catch (err) {
    console.error("[email] priority email failed", err);
    return "failed";
  }
}

/** A friend has just been confirmed, so the person who invited them may have reached 3. */
export async function checkInviter(friendId: string) {
  const f = await one<{ referred_by: string | null }>("SELECT referred_by FROM lattic.students WHERE id=$1", [friendId]).catch(() => null);
  if (f?.referred_by) await sendPriority(f.referred_by);
}

type MentorRow = { name: string; email: string; institution: string; degree: string; field: string; hours: string };

export function mentorReceivedMessage(m: MentorRow): Message {
  const first = firstName(m.name);
  const role = "If you join us, you'll mentor one small pod: written feedback every week, a sign-off on their questions in week 3, and one session you choose to teach. We give you a session kit, and there's an orientation before the cohort starts in April 2027.";
  const next = "A real person will read your application, and we'll write to you at this address. There's nothing you need to do now.";
  const sent: [string, string][] = [["Institution", m.institution], ["Stage", m.degree], ["Field", m.field], ["Hours a week", m.hours]];
  const page = `${siteUrl()}/mentors`;
  return {
    to: m.email,
    subject: `${first}, we got your mentor application`,
    text: [`Hi ${first},`, "Thanks for offering to mentor with Lattic. Your application is in.", next, `What you told us:\n${sent.map(([k, v]) => `${k}: ${v}`).join("\n")}`, role, `More about mentoring: ${page}`, "Something wrong, or changed your mind? Just reply to this email.", "Team Lattic"].join("\n\n"),
    html: layout(`Thanks for applying, ${first}.`, [
      p("Your mentor application is in."),
      p(esc(next)),
      `<table role="presentation" cellspacing="0" cellpadding="0" style="margin:0 0 20px;width:100%;border-top:1px solid #2a2e37">${sent.map(([k, v]) => `<tr><td style="padding:10px 16px 10px 0;border-bottom:1px solid #2a2e37;font-size:14px;color:#a4a7af;white-space:nowrap;vertical-align:top">${esc(k)}</td><td style="padding:10px 0;border-bottom:1px solid #2a2e37;font-size:14px;color:#f4f1ec">${esc(v)}</td></tr>`).join("")}</table>`,
      p(esc(role)),
      button(page, "What mentors do"),
      small("Something wrong, changed your mind, or didn't apply? Just reply to this email."),
    ]),
  };
}

/** Confirms a mentor application and records exactly what happened. Never throws. */
export async function sendMentorReceived(mentorId: string): Promise<string> {
  try {
    const row = await mentorOne<MentorRow>("SELECT name, email, institution, degree, field, hours FROM lattic.mentor_applications WHERE id=$1", [mentorId]);
    if (!row) return "failed";
    const m = mentorReceivedMessage(row);
    const e = await mentorOne<{ id: string }>("INSERT INTO lattic.mentor_emails (mentor_id, kind, to_email, subject, status) VALUES ($1,'application received',$2,$3,'sending') RETURNING id", [mentorId, m.to, m.subject]);
    const r = await deliver(m, e!.id);
    await mentorQuery("UPDATE lattic.mentor_emails SET status=$2, provider_id=$3, error=$4, updated_at=now() WHERE id=$1", [e!.id, r.status, r.status === "sent" ? r.id : null, r.status === "failed" ? r.error : null]);
    return r.status;
  } catch (err) {
    console.error("[email] mentor confirmation failed", err);
    return "failed";
  }
}

/** Sends a contact message to the team's inbox. Pressing Reply there writes straight back to the person. Never throws. */
export async function sendContact(id: string): Promise<string> {
  try {
    const row = await one<{ name: string; email: string; who: string; message: string }>("SELECT name, email, who, message FROM lattic.contact_messages WHERE id=$1", [id]);
    if (!row) return "failed";
    const m: Message = {
      to: REPLY_TO,
      replyTo: row.email,
      subject: `New website message (${row.who})`, // no name here: subjects stay in the email log after a message is deleted
      text: [`From: ${row.name} (${row.who})`, `Email: ${row.email}`, row.message, "Reply to this email to answer them."].join("\n\n"),
      html: layout("New message from the website", [
        p(`<strong style="color:#f4f1ec">${esc(row.name)}</strong> (${esc(row.who)})<br>${esc(row.email)}`),
        `<p style="margin:0 0 20px;padding:16px;border:1px solid #2a2e37;border-radius:12px;color:#f4f1ec;white-space:pre-wrap">${esc(row.message)}</p>`,
        small("Reply to this email to answer them. Someone typed this into the public contact form, so be careful with any links."),
      ]),
    };
    const r = await deliver(m);
    await query("INSERT INTO lattic.emails (kind, to_email, subject, status, provider_id, error) VALUES ('contact message',$1,$2,$3,$4,$5)", [m.to, m.subject, r.status, r.status === "sent" ? r.id : null, r.status === "failed" ? r.error : null]);
    await query("UPDATE lattic.contact_messages SET email_status=$2 WHERE id=$1", [id, r.status]);
    return r.status;
  } catch (err) {
    console.error("[email] contact message failed", err);
    return "failed";
  }
}

/**
 * Mail sent to any @lattic.in address, such as a reply to support@lattic.in, lands in Resend. This passes it on to the team's
 * Gmail, where Reply answers the person who wrote. Returns false when it should be tried again.
 */
export async function forwardReceived(id: string): Promise<boolean> {
  if (!emailConnected()) return true;
  const res = await fetch(`${process.env.RESEND_API_URL || "https://api.resend.com"}/emails/receiving/${encodeURIComponent(id)}?html_format=cid`, {
    signal: AbortSignal.timeout(10_000),
    headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}` },
  });
  if (!res.ok) {
    console.error("[email] couldn't read a received email", res.status);
    return false;
  }
  const e = (await res.json()) as { from?: string; subject?: string; text?: string | null; html?: string | null; reply_to?: string[] | null; attachments?: { filename?: string }[] | null; authentication?: { dmarc?: string } | null };
  const from = e.from ?? "";
  // Never forward our own mail, or two addresses could write to each other forever.
  if (!from || /@lattic\.in>?\s*$/i.test(from)) return true;
  // At most 30 a day, so spam can't use up the emails students and mentors need. The rest can be read in Resend.
  const today = await one<{ n: number }>("SELECT count(*)::int AS n FROM lattic.emails WHERE kind='forwarded email' AND created_at > now() - interval '1 day'");
  if ((today?.n ?? 0) >= 30) return true;
  const words = (e.text || (e.html ?? "").replace(/<(style|script)[\s\S]*?<\/\1>/gi, "").replace(/<br\s*\/?>|<\/p>|<\/div>/gi, "\n").replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, "&")).trim().slice(0, 20_000) || "(no text)";
  const files = (e.attachments ?? []).map((a) => a.filename || "unnamed file");
  const notes = [
    files.length ? `Attached files: ${files.join(", ")}. Open them in Resend, under Emails, Receiving.` : "",
    e.authentication?.dmarc === "fail" ? "Careful: this email failed a sender check, so it may not be from who it says." : "",
    "Reply to this email to answer them.",
  ].filter(Boolean);
  const m: Message = {
    to: REPLY_TO,
    replyTo: e.reply_to?.[0] || from,
    subject: `Fwd: ${(e.subject || "(no subject)").replace(/\s+/g, " ").slice(0, 150)}`,
    text: [`From: ${from}`, words, ...notes].join("\n\n"),
    html: layout("New email to lattic.in", [
      p(`From <strong style="color:#f4f1ec">${esc(from)}</strong>`),
      `<p style="margin:0 0 20px;padding:16px;border:1px solid #2a2e37;border-radius:12px;color:#f4f1ec;white-space:pre-wrap">${esc(words)}</p>`,
      ...notes.map((n) => small(esc(n))),
    ]),
  };
  const r = await deliver(m, `forward-${id}`);
  if (r.status !== "sent") return false;
  await query("INSERT INTO lattic.emails (kind, to_email, subject, status, provider_id) SELECT 'forwarded email',$1,'Email sent to lattic.in','sent',$2 WHERE NOT EXISTS (SELECT 1 FROM lattic.emails WHERE provider_id=$2)", [m.to, r.id]);
  return true;
}

export async function sendAdminCode(to: string, code: string): Promise<Result> {
  const m: Message = {
    to,
    subject: "Your Lattic admin code",
    text: `Your code is ${code}. It works for 10 minutes. If you didn't ask for it, ignore this email.`,
    html: layout("Your admin code", [`<p style="margin:0 0 16px;font-size:34px;letter-spacing:.2em;color:#ffb088">${code}</p>`, p("It works for 10 minutes."), small("If you didn't ask for it, ignore this email. Never share it.")]),
  };
  const r = await deliver(m);
  await query("INSERT INTO lattic.emails (kind, to_email, subject, status, provider_id, error) VALUES ('admin code',$1,$2,$3,$4,$5)", [to, m.subject, r.status, r.status === "sent" ? r.id : null, r.status === "failed" ? r.error : null]);
  return r;
}
