import type { Metadata } from "next";
import { Suspense } from "react";
import { ScrollFx } from "@/components/motion/scroll-fx";
import { Container, Dot } from "@/components/primitives";
import { JoinForm } from "@/components/join-form";

export const metadata: Metadata = {
  title: "Join",
  description: "Join the waitlist for Lattic's first cohort in April 2027, or apply to mentor.",
};

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

/** Reads ?tab=mentor, ?email= and ?grade= (sent by the home page teaser) inside Suspense. */
async function JoinFormFromParams({ searchParams }: { searchParams: PageProps<"/join">["searchParams"] }) {
  const sp = await searchParams;
  const tab = one(sp.tab) === "mentor" ? "mentor" : "student";
  return <JoinForm initialTab={tab} defaults={{ email: one(sp.email), grade: one(sp.grade) }} />;
}

export default function JoinPage({ searchParams }: PageProps<"/join">) {
  return (
    <div className="pt-12 pb-24 md:pt-20">
      <Container className="grid items-start gap-12 md:grid-cols-[0.85fr_1.15fr] md:gap-16">
        <div className="md:sticky md:top-28">
          <p className="text-mint">First cohort, April 2027</p>
          <h1 className="font-display mt-3 text-[clamp(2.6rem,5vw,4.2rem)] leading-[1.02] font-normal">Join Lattic.</h1>
          <p className="mt-5 max-w-[44ch] text-[1.1rem] text-mute">
            Students in Grades 9 to 12 can join the waitlist now; applications open in January. Undergrad and master&apos;s
            students can apply to mentor.
          </p>
          <ul className="mt-8 grid gap-4 text-soft">
            <li className="grid grid-cols-[12px_1fr] items-baseline gap-3.5">
              <Dot tone="lilac" />A small pod and a mentor matched to your field where possible.
            </li>
            <li className="grid grid-cols-[12px_1fr] items-baseline gap-3.5">
              <Dot tone="apricot" />
              Free to apply.
            </li>
            <li className="grid grid-cols-[12px_1fr] items-baseline gap-3.5">
              <Dot tone="mint" />
              Your details are used only for admissions, mentor matching and parent consent. Never sold, no ad trackers.
            </li>
          </ul>
        </div>
        <Suspense fallback={<JoinForm initialTab="student" defaults={{}} />}>
          <JoinFormFromParams searchParams={searchParams} />
        </Suspense>
      </Container>
      <ScrollFx />
    </div>
  );
}
