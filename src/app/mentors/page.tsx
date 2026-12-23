import type { Metadata } from "next";
import { ScrollFx } from "@/components/motion/scroll-fx";
import { Container, Section, H2, Lede, ButtonLink, Dot } from "@/components/primitives";
import { MENTOR_GETS, MENTOR_JOBS } from "@/lib/content";
import { MentorForm } from "@/components/mentor-form";
import { MentorOrbit } from "@/components/mentor-orbit";
import { HeroLight } from "@/components/hero-light";

export const metadata: Metadata = {
  title: "Mentors",
  description: "Undergrad and master's students: mentor a small pod of high school students for about 1 to 1.5 hours a week. Session kits included.",
  alternates: { canonical: "/mentors" },
};

export default function MentorsPage() {
  return (
    <>
      <header className="relative overflow-hidden pt-14 pb-16 md:pt-20">
        <HeroLight intensity={0.85} />
        <Container className="relative grid items-center gap-12 md:grid-cols-[1.2fr_1fr]">
          <div>
            <p className="text-sand">For undergrad and master&apos;s students</p>
            <h1 className="font-display mt-3 max-w-[15ch] text-[clamp(2.6rem,5.5vw,4.6rem)] leading-[1.02] font-normal">
              Be the person who writes back.
            </h1>
            <p className="mt-6 max-w-[48ch] text-[1.15rem] text-[#cfd0d4]">
              Most high school students never start research because they don&apos;t know who to ask. Mentor one small pod for
              8 weeks, about 1 to 1.5 hours a week, starting April 2027.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <ButtonLink href="#apply">Apply to mentor</ButtonLink>
              <ButtonLink href="#role" variant="quiet">What you&apos;d do</ButtonLink>
            </div>
          </div>
          <MentorOrbit />
        </Container>
      </header>

      <Section id="role">
        <H2>What mentors do.</H2>
        <Lede>We run a mentor orientation before the cohort starts, so you won&apos;t be figuring it out alone.</Lede>
        <ol data-stagger className="mt-10 grid gap-4 sm:grid-cols-2">
          {MENTOR_JOBS.map(([title, text], i) => (
            <li key={title} className="grid grid-cols-[40px_1fr] gap-4 rounded-[20px] border border-line bg-surface p-6">
              <span className="grid size-9 place-items-center rounded-full bg-sand text-[0.9rem] font-semibold text-ink">{i + 1}</span>
              <div>
                <h3 className="font-display text-[1.35rem] leading-tight font-medium">{title}</h3>
                <p className="mt-2 text-soft">{text}</p>
              </div>
            </li>
          ))}
        </ol>
      </Section>

      <Section>
        <div className="grid gap-10 md:grid-cols-2 md:gap-16">
          <H2>What mentors get.</H2>
          <ul className="divide-y divide-line border-y border-line">
            {MENTOR_GETS.map((g) => (
              <li key={g} className="grid grid-cols-[12px_1fr] items-baseline gap-4 py-5 text-soft">
                <Dot tone="sand" />
                {g}
              </li>
            ))}
          </ul>
        </div>
      </Section>

      <Section id="mentor-list">
        <div className="rounded-[20px] border border-dashed border-line px-6 py-10 text-center md:py-14">
          <h2 className="font-display text-[clamp(1.6rem,3vw,2.2rem)] leading-tight font-medium">Our first mentors will appear here.</h2>
          <p className="mx-auto mt-3 max-w-[46ch] text-mute">We&apos;ll add each person, and what they study, once they&apos;re confirmed.</p>
        </div>
      </Section>

      <Section id="apply">
        <div className="grid items-start gap-10 md:grid-cols-[0.8fr_1.2fr] md:gap-16">
          <div className="md:sticky md:top-28">
            <H2>Apply to mentor.</H2>
            <p className="mt-4 max-w-[40ch] text-soft">Tell us what you study and why you&apos;d like to mentor.</p>
            <p className="mt-4 max-w-[40ch] text-[0.95rem] text-mute">The weekly time is our best estimate, and we&apos;re still confirming it.</p>
          </div>
          <MentorForm />
        </div>
      </Section>
      <ScrollFx />
    </>
  );
}
