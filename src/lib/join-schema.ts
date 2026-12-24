import { z } from "zod";
import { emailSchema, fieldErrors } from "./waitlist";

/** Mentor application: shared by the form and /api/join. (Students use lib/waitlist.ts.) */
export { fieldErrors };
export const DEGREE_STAGES = ["Undergraduate", "Master's", "Other"] as const;
export const HOURS = ["1", "1.5", "2 or more"] as const;

/** The words beside the tick box. Saved with each application, so there is a record of what they agreed to. */
export const COMMIT_TEXT = "I can give about 1 to 1.5 hours a week for the 8-week cohort.";

export const mentorSchema = z.object({
  name: z.string({ error: "Enter your full name." }).trim().min(2, "Enter your full name.").max(120),
  email: emailSchema,
  institution: z.string({ error: "Enter your university or institution." }).trim().min(2, "Enter your university or institution.").max(160),
  degree: z.enum(DEGREE_STAGES, { message: "Choose your degree stage." }),
  field: z.string({ error: "Enter your main research field." }).trim().min(2, "Enter your main research field.").max(120),
  hours: z.enum(HOURS, { message: "Choose how many hours a week you have." }),
  profileUrl: z
    .string()
    .trim()
    .max(300, "That link is too long.")
    .regex(/^https?:\/\/[^\s]+\.[^\s]+$/i, "Enter a full link starting with https://, or leave this blank.")
    .optional()
    .or(z.literal("")),
  why: z.string({ error: "Tell us a little more: at least a sentence or two." }).trim().min(20, "Tell us a little more: at least a sentence or two.").max(2000),
  commit: z.literal(true, { message: "Tick this box to confirm you can give about 1 to 1.5 hours a week." }),
});
