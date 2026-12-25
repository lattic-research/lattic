import { z } from "zod";

/** Everything the student waitlist form and its API share. */

export const FRIENDS_FOR_PRIORITY = 3;
/** What a student can pick on the form. */
export const GRADES = ["9", "10", "11", "12", "Other"] as const;
/** Admin also knows Grade 8, which early sign-ups could pick. */
export const ADMIN_GRADES = ["8", ...GRADES] as const;
export const TOPICS = [
  "Biology and health",
  "Mind and behaviour",
  "Physics and space",
  "Chemistry",
  "Computers and AI",
  "Maths and data",
  "Environment",
  "Money and business",
  "Society and history",
  "Not sure yet",
] as const;
/** Topics are saved under the names above, so earlier answers still match. Students see US spelling. */
export const topicLabel = (t: string) => t.replace("behaviour", "behavior").replace("Maths", "Math");
export const MAX_TOPICS = 3;
export const HEARD_FROM = ["Friend", "Teacher or school", "Instagram", "LinkedIn", "WhatsApp", "YouTube", "Google search", "Other"] as const;
export const CONSENT_TEXT = "I agree to the Privacy Policy and Terms. If I'm under 18, I've asked my parent or guardian.";
export const CODE_PATTERN = /^[2-9A-HJKMNP-Z]{6}$/;

export const cleanCode = (v: string) => v.trim().toUpperCase().replace(/[^0-9A-Z]/g, "").slice(0, 12);
export const firstName = (name: string) => name.trim().split(/\s+/)[0] ?? "";
export const gradeLabel = (grade: string, other?: string | null) => (grade === "Other" ? other || "Other" : `Grade ${grade}`);

// Letters from any language, plus the marks real names use. No links, numbers or symbols, because names go into emails.
const NAME = /^[\p{L}\p{M}][\p{L}\p{M} .'’-]*$/u;
const required = (message: string, max: number) => z.string({ error: message }).trim().min(2, message).max(max, `Keep this under ${max} characters.`);

const name = z
  .string({ error: "Enter your full name." })
  .trim()
  .min(2, "Enter your full name.")
  .max(80, "Keep your name under 80 characters.")
  .regex(NAME, "Use letters only in your name.");
export const emailSchema = z
  .string({ error: "Enter your email address." })
  .trim()
  .toLowerCase()
  .min(1, "Enter your email address.")
  .max(200, "That email address is too long.")
  .pipe(z.email("Enter a valid email address, like name@example.com."));

const gradeFields = {
  grade: z.enum(GRADES, { message: "Choose your grade." }),
  gradeOther: z.string().trim().max(60, "Keep this under 60 characters.").optional(),
};
const needsOther = (d: { grade?: string; gradeOther?: string }, ctx: z.RefinementCtx) => {
  if (d.grade === "Other" && !d.gradeOther) ctx.addIssue({ code: "custom", path: ["gradeOther"], message: "Tell us your grade or year." });
};

export const stepOneSchema = z
  .object({ name, email: emailSchema, ...gradeFields, consent: z.literal(true, { message: "Tick this box to join." }) })
  .superRefine(needsOther);

export const stepTwoSchema = z
  .object({
    city: required("Enter your city or town.", 80),
    school: required("Enter your school's name.", 120),
    topics: z.array(z.enum(TOPICS)).min(1, "Pick at least one topic.").max(MAX_TOPICS, `Pick up to ${MAX_TOPICS} topics.`),
    question: z.string().trim().max(300, "Keep this under 300 characters.").optional(),
    phoneCountry: z.string().regex(/^[A-Z]{2}$/, "Choose a country code."),
    phone: z.string().trim().max(24, "That number is too long.").optional(),
    heardFrom: z.enum(HEARD_FROM, { message: "Choose one." }),
    heardOther: z.string().trim().max(80, "Keep this under 80 characters.").optional(),
    code: z.string().optional(),
  })
  .superRefine((d, ctx) => {
    if (d.heardFrom === "Other" && !d.heardOther) ctx.addIssue({ code: "custom", path: ["heardOther"], message: "Tell us where." });
  });

/** Admin edits: same rules, but every field is optional. */
export const adminEditSchema = z
  .object({
    name,
    email: emailSchema,
    ...gradeFields,
    grade: z.enum(ADMIN_GRADES, { message: "Choose your grade." }),
    city: z.string().trim().max(80),
    school: z.string().trim().max(120),
    question: z.string().trim().max(300),
    note: z.string().trim().max(1000),
  })
  .partial()
  .superRefine(needsOther);

export function fieldErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    if (!out[key]) out[key] = issue.message;
  }
  return out;
}

/* ---------- "Did you mean gmail.com?" ---------- */

const COMMON = ["gmail.com", "yahoo.com", "yahoo.co.in", "outlook.com", "hotmail.com", "icloud.com", "rediffmail.com"];
const REAL = new Set([...COMMON, "ymail.com", "mail.com", "gmx.com", "live.com", "aol.com", "me.com", "msn.com", "email.com", "proton.me", "protonmail.com", "googlemail.com", "outlook.in", "yahoo.in", "hotmail.co.uk", "yahoo.co.uk", "mac.com", "zoho.com"]);

function distance(a: string, b: string): number {
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    for (let j = 1; j <= b.length; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    prev = cur;
  }
  return prev[b.length];
}

export function suggestEmail(email: string): string | null {
  const m = email.trim().toLowerCase().match(/^([^@\s]+)@([^@\s]+)$/);
  if (!m || REAL.has(m[2])) return null;
  const best = COMMON.map((d) => ({ d, n: distance(m[2], d) })).sort((a, b) => a.n - b.n)[0];
  return best.n <= 2 ? `${m[1]}@${best.d}` : null;
}

/* ---------- What the student's own screens receive ---------- */

export type StudentStatus = {
  name: string;
  email: string;
  grade: string;
  code: string;
  friends: number;
  invitedBy: string | null;
  complete: boolean;
  emailStatus: "sending" | "sent" | "problem" | "bounced" | "not_connected";
};
