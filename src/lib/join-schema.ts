import { z } from "zod";

/** Shared by the Join form (client) and /api/join (server). Field set matches the original lattic.ai.studio form. */

export const GRADES = ["9", "10", "11", "12"] as const;
export const STREAMS = ["Humanities", "Commerce", "Medical", "Non-Medical", "PCMB"] as const;
export const DEGREE_STAGES = ["Undergraduate", "Master's", "Other"] as const;
export const HOURS = ["1", "1.5", "2 or more"] as const;

const name = z.string({ error: "Enter your full name." }).trim().min(2, "Enter your full name.").max(120);
const email = z.string({ error: "Enter a valid email address, like name@example.com." }).trim().toLowerCase().email("Enter a valid email address, like name@example.com.");

export const studentSchema = z
  .object({
    type: z.literal("student"),
    website: z.string().max(0).optional(), // honeypot: "Leave blank"
    name,
    email,
    grade: z.enum(GRADES, { message: "Choose your grade." }),
    city: z.string({ error: "Enter your city or town." }).trim().min(2, "Enter your city or town.").max(80),
    school: z.string().trim().max(120).optional().or(z.literal("")),
    stream: z.enum(STREAMS, { message: "Choose your stream." }),
    under18: z.boolean(),
    parentEmail: z.string().trim().toLowerCase().optional().or(z.literal("")),
    confirm: z.literal(true, { message: "Tick this box to confirm your details." }),
  })
  .superRefine((d, ctx) => {
    // The parent email is always asked for; it's required if the student is under 18, and checked whenever given.
    if (!d.parentEmail) {
      if (!d.under18) return;
      ctx.addIssue({ code: "custom", path: ["parentEmail"], message: "Enter a parent or guardian email. It's required if you're under 18." });
      return;
    }
    if (!z.string().email().safeParse(d.parentEmail).success) {
      ctx.addIssue({ code: "custom", path: ["parentEmail"], message: "Enter a valid parent or guardian email address." });
    } else if (d.parentEmail === d.email) {
      ctx.addIssue({ code: "custom", path: ["parentEmail"], message: "Use your parent or guardian's own email, not yours." });
    }
  });

export const mentorSchema = z.object({
  type: z.literal("mentor"),
  website: z.string().max(0).optional(), // honeypot: "Leave blank"
  name,
  email,
  institution: z.string({ error: "Enter your university or institution." }).trim().min(2, "Enter your university or institution.").max(160),
  degree: z.enum(DEGREE_STAGES, { message: "Choose your degree stage." }),
  field: z.string({ error: "Enter your main research field." }).trim().min(2, "Enter your main research field.").max(120),
  hours: z.enum(HOURS, { message: "Choose how many hours a week you have." }),
  profileUrl: z
    .string()
    .trim()
    .url("Enter a full link starting with https://, or leave this blank.")
    .optional()
    .or(z.literal("")),
  why: z.string({ error: "Tell us a little more: at least a sentence or two." }).trim().min(20, "Tell us a little more: at least a sentence or two.").max(2000),
  commit: z.literal(true, { message: "Tick this box to confirm you can give 1 to 1.5 hours a week." }),
});

export const joinSchema = z.discriminatedUnion("type", [studentSchema, mentorSchema]);

export type StudentEntry = z.infer<typeof studentSchema>;
export type MentorEntry = z.infer<typeof mentorSchema>;
export type JoinEntry = z.infer<typeof joinSchema>;

/** Flatten zod issues to { field: firstMessage }. */
export function fieldErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    if (!out[key]) out[key] = issue.message;
  }
  return out;
}
