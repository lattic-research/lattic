import type { JoinEntry } from "./join-schema";

/**
 * Email for waitlist and mentor sign-ups: one message to the person who signed up,
 * one to the Lattic admin inbox.
 *
 * NOT CONNECTED YET. Until an email provider is set up, messages are only logged
 * on the server. To connect one later:
 *   1. Pick a provider (for example Resend, Postmark, or Cloudflare Email Sending).
 *   2. Set env vars: EMAIL_PROVIDER_API_KEY, EMAIL_FROM (a verified sender), ADMIN_EMAIL.
 *   3. Replace the body of `deliver()` below with the provider's send call.
 * Nothing else needs to change: the messages are already written.
 */

type Message = { to: string; subject: string; text: string; replyTo?: string };

async function deliver(message: Message): Promise<void> {
  if (!process.env.EMAIL_PROVIDER_API_KEY) {
    console.info("[email not configured] would send:", { to: message.to, subject: message.subject });
    return;
  }
  // TODO: call the email provider here, using process.env.EMAIL_FROM as the sender.
  console.info("[email] provider key present but no provider wired in deliver()");
}

function userMessage(e: JoinEntry): Message {
  if (e.type === "student") {
    return {
      to: e.email,
      subject: "You're on the Lattic waitlist",
      text: [
        `Hi ${e.name.split(" ")[0]},`,
        "",
        "Thanks for joining the waitlist for Lattic's first cohort, starting April 2027.",
        "Applications open in January, and we'll email you as soon as they do.",
        e.under18 ? `We'll also write to your parent or guardian at ${e.parentEmail} to confirm they agree.` : "",
        "",
        "Lattic",
      ]
        .filter((l, i, a) => !(l === "" && a[i - 1] === ""))
        .join("\n"),
    };
  }
  return {
    to: e.email,
    subject: "We've received your Lattic mentor application",
    text: [
      `Hi ${e.name.split(" ")[0]},`,
      "",
      "Thanks for applying to mentor with Lattic. We'll read your application and get back to you before the April 2027 cohort.",
      "",
      "Lattic",
    ].join("\n"),
  };
}

function adminMessage(e: JoinEntry, adminEmail: string): Message {
  const rows =
    e.type === "student"
      ? [
          ["Name", e.name], ["Email", e.email], ["Grade", e.grade], ["City", e.city], ["School", e.school || "-"],
          ["Stream", e.stream], ["Under 18", e.under18 ? "Yes" : "No"],
          ["Parent email", e.parentEmail || "-"],
        ]
      : [
          ["Name", e.name], ["Email", e.email], ["Institution", e.institution], ["Degree stage", e.degree],
          ["Field", e.field], ["Hours per week", e.hours], ["Profile", e.profileUrl || "-"], ["Why", e.why],
        ];
  return {
    to: adminEmail,
    replyTo: e.email,
    subject: e.type === "student" ? `New student waitlist entry: ${e.name}` : `New mentor application: ${e.name}`,
    text: rows.map(([k, v]) => `${k}: ${v}`).join("\n"),
  };
}

export async function sendJoinEmails(entry: JoinEntry): Promise<void> {
  const admin = process.env.ADMIN_EMAIL;
  const messages = [userMessage(entry)];
  if (admin) messages.push(adminMessage(entry, admin));
  else console.info("[email] ADMIN_EMAIL not set, skipping admin notification");
  await Promise.all(messages.map(deliver));
}
