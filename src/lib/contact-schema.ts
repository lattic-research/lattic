import { z } from "zod";
import { emailSchema } from "./waitlist";

/** Contact message: shared by the form and /api/contact. */
export const WHO = ["Student", "Parent or guardian", "Mentor", "Teacher or school", "Someone else"] as const;

export const contactSchema = z.object({
  name: z.string({ error: "Enter your name." }).trim().min(2, "Enter your name.").max(120),
  email: emailSchema,
  who: z.enum(WHO, { message: "Choose who you are." }),
  message: z.string({ error: "Write your message." }).trim().min(10, "Write a little more, so we can help.").max(2000),
});
