import type { Metadata } from "next";
import { ScrollFx } from "@/components/motion/scroll-fx";
import { Container, Section, H2, Lede, ButtonLink, Dot } from "@/components/primitives";
import { MENTOR_DOES, MENTOR_GETS } from "@/lib/content";
import { MentorOrbit } from "@/components/mentor-orbit";
import { HeroLight } from "@/components/hero-light";

export const metadata: Metadata = {
  title: "Mentors",
  description: "Undergrad and master's students mentor a small pod of high school students for 1 to 1.5 hours a week.",
};

const WEEK_FOR_MENTOR = [
  ["Weeks 1 to 3: give feedback", "You read your pod's work and give written feedback."],
  ["Week 3: sign off", "Approve each student's question and hypothesis, so nobody starts a project they can't finish."],
  ["Weeks 4 to 8: teach", "Run the sessions with a ready-made session kit, give feedback, then score the talks at Demo Day."],
];

export default function MentorsPage() {
  return (
    <>
      <header className="relative overflow-hidden pt-14 pb-16 md:pt-20">
        <HeroLight intensity={0.85} />
        <Container className="relative grid items-center gap-12 md:grid-cols-[1.2fr_1fr]">
          <div>
            <p className="text-lilac">Mentor network</p>
            <h1 className="font-display mt-3 max-w-[15ch] text-[clamp(2.6rem,5.5vw,4.6rem)] leading-[1.02] font-normal">
              Mentors who read your work, not just your email.
            </h1>
            <p className="mt-6 max-w-[52ch] text-[1.15rem] text-[#cfd0d4]">
              Lattic teaches every student the research basics, then pairs small pods with undergrad and master&apos;s
              mentors as mentor fields are confirmed.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <ButtonLink href="/join?tab=mentor">Apply as a mentor</ButtonLink>
            </div>
          </div>
          <MentorOrbit />
        </Container>
      </header>

      <Section>
        <div className="grid gap-10 md:grid-cols-2 md:gap-16">
          <div>
            <H2>What mentors do.</H2>
            <Lede>{MENTOR_DOES}</Lede>
          </div>
          <ol className="grid gap-4">
            {WEEK_FOR_MENTOR.map(([title, text], i) => (
              <li key={title} className="grid grid-cols-[40px_1fr] gap-4 rounded-[16px] border border-line bg-surface p-5">
                <span className="grid size-9 place-items-center rounded-full bg-lilac text-[0.9rem] font-semibold text-ink">{i + 1}</span>
                <div>
                  <p className="font-semibold">{title}</p>
                  <p className="mt-1 text-soft">{text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </Section>

      <Section>
        <div className="grid gap-10 md:grid-cols-2 md:gap-16">
          <H2>What mentors get.</H2>
          <ul className="divide-y divide-line border-y border-line">
            {MENTOR_GETS.map((g) => (
              <li key={g} className="grid grid-cols-[12px_1fr] items-baseline gap-4 py-5 text-soft">
                <Dot tone="lilac" />
                {g}
              </li>
            ))}
          </ul>
        </div>
      </Section>

      <Section id="mentor-list">
        <H2>Mentors for Lattic</H2>
        <p data-up className="mt-4 text-[1.15rem] text-mute">Mentors displaying soon</p>
      </Section>

      <Section>
        <div className="rounded-[24px] border border-line bg-surface p-7 md:p-12">
          <p className="text-mint">First mentors announced soon</p>
          <h2 className="font-display mt-3 max-w-[22ch] text-[clamp(1.8rem,3.4vw,2.6rem)] leading-[1.1] font-medium">
            We&apos;re onboarding our first undergrad and master&apos;s mentors for April 2027.
          </h2>
          <p className="mt-4 max-w-[58ch] text-mute">
            Specific research fields will be confirmed as mentors join. The commitment is 1 to 1.5 hours a week for the
            8-week cohort, and if the pilot goes well, there&apos;s a paid mentor spot in the next one.
          </p>
          <ButtonLink href="/join?tab=mentor" className="mt-8">
            Apply as a mentor
          </ButtonLink>
        </div>
      </Section>
      <ScrollFx />
    </>
  );
}
