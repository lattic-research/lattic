import type { Metadata } from "next";
import Link from "next/link";
import { Container, Dot } from "@/components/primitives";
import { MentorForm } from "@/components/mentor-form";

export const metadata: Metadata = { title: "Apply to mentor", description: "Undergrad and master's students can apply to mentor Lattic's first cohort in April 2027." };

/** Mentor applications live at /join?tab=mentor. A plain /join goes to the student waitlist (see next.config.ts). */
export default function MentorApplyPage() {
  return (
    <Container className="grid items-start gap-12 pt-10 pb-24 md:grid-cols-[0.85fr_1.15fr] md:gap-16 md:pt-16">
      <div className="md:sticky md:top-28">
        <p className="text-lilac">First cohort, April 2027</p>
        <h1 className="font-display mt-3 text-[clamp(2.6rem,5vw,4.2rem)] leading-[1.02] font-normal">Mentor with Lattic.</h1>
        <p className="mt-5 max-w-[44ch] text-[1.1rem] text-mute">For undergrad and master&apos;s students. One small pod, 1 to 1.5 hours a week, for 8 weeks.</p>
        <ul className="mt-8 grid gap-4 text-soft">
          <li className="grid grid-cols-[12px_1fr] items-baseline gap-3.5"><Dot tone="lilac" />A session kit for every lesson you teach.</li>
          <li className="grid grid-cols-[12px_1fr] items-baseline gap-3.5"><Dot tone="mint" />Written confirmation of your mentorship.</li>
        </ul>
        <p className="mt-8 text-mute">Still at school? <Link href="/waitlist" className="text-apricot underline decoration-apricot/40 underline-offset-4">Join the student waitlist</Link></p>
      </div>
      <MentorForm />
    </Container>
  );
}
