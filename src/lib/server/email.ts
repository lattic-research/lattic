import "server-only";
import { one, query } from "./db";
import { FRIENDS_FOR_PRIORITY, firstName } from "@/lib/waitlist";

/**
 * Email, through Resend. Needs two settings in Vercel:
 *   RESEND_API_KEY  the key from resend.com
 *   EMAIL_FROM      for example: Lattic <hello@yourdomain>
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

type Message = { to: string; subject: string; text: string; html: string };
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
      body: JSON.stringify({ from: FROM(), to: [m.to], reply_to: REPLY_TO, subject: m.subject, text: m.text, html: m.html }),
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
<p style="margin:0 0 24px;letter-spacing:.28em;font-size:14px;color:#f4f1ec">LATTIC</p>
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
  const guide = `${siteUrl()}/guide`;
  const friends = `Invite ${FRIENDS_FOR_PRIORITY} friends and you'll get priority access: you apply before the rest of the waitlist. Invites change when you can apply, not who gets a seat.`;
  return {
    to: s.email,
    subject: `${first}, you've got early access to Lattic`,
    text: [`Hi ${first},`, "You're in early. Seats in our first cohort are limited.", next, twelve, `Don't want to wait? Our free start guide takes you from an idea to a question you can test: ${guide}`, friends, `Your invite link: ${invite}`, `Your page, with your friend count: ${page}`, "Under 18? Show this email to your parent or guardian.", "Team Lattic", `Didn't sign up? Remove yourself here: ${page}#remove`].filter(Boolean).join("\n\n"),
    html: layout(`You're in early, ${first}.`, [
      p("Seats in our first cohort are limited."),
      p(esc(next)),
      twelve ? p(esc(twelve)) : "",
      p(`Don't want to wait? <a href="${esc(guide)}" style="color:#ffb088">Our free start guide</a> takes you from an idea to a question you can test.`),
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
