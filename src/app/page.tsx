import Link from "next/link";
import { ScrollFx } from "@/components/motion/scroll-fx";
import { Container, Section, H2, Lede, ButtonLink, Dot } from "@/components/primitives";
import { HeroLattice } from "@/components/hero-lattice";
import { HeroLight } from "@/components/hero-light";
import { WeekFlaps } from "@/components/week-flaps";
import { Intro } from "@/components/motion/intro";
import { VelocityMarquee } from "@/components/velocity-marquee";
import ExpandableCardDemo from "@/components/expandable-card-demo-standard";
import { DashedRing, DeskIcon, QuestionScribble, ReplyIcon } from "@/components/doodles";
import { WaitlistCta } from "@/components/waitlist-cta";
import { LogoMark } from "@/components/logo";
import { DIFFERENT, FAMILIAR, OUTPUTS } from "@/lib/content";

export default function Home() {
  return (
    <>
      <Intro />

      {/* Hero */}
      <header className="relative overflow-hidden pt-10 pb-20 md:pt-14 md:pb-24">
        <HeroLight />
        <Container className="relative grid items-center gap-12 md:grid-cols-2">
          <div data-parallax="-70" data-parallax-start="top">
            <h1
              data-hero-title
              className="font-display max-w-[14ch] text-[clamp(2.7rem,6vw,5.2rem)] leading-none font-normal tracking-[-0.015em]"
            >
              Turn the question in your head into real research.
            </h1>
            <p data-hero-reveal className="mt-6 mb-8 max-w-[38ch] text-[1.18rem] text-[#cfd0d4]">
              Pick a question you actually care about, collect real data, and show what you found at Demo Day. A mentor
              helps you the whole way. No lab needed.
            </p>
            <div data-hero-reveal className="flex flex-wrap gap-3">
              <ButtonLink href="/waitlist">Join the waitlist</ButtonLink>
              <ButtonLink href="/#program" variant="quiet">
                See how it works
              </ButtonLink>
            </div>
            <ul data-hero-reveal className="mt-10 inline-grid grid-cols-[auto_auto] text-[0.85rem] text-mute sm:text-[0.92rem]">
              {[
                ["Grades 9–12", "no experience needed"],
                ["Free", "first cohort, April 2027"],
              ].map(([big, small], i) => (
                <li key={big} className={i === 0 ? "pr-4 sm:pr-7" : "border-l border-line px-4 sm:px-7"}>
                  <strong className="font-display block text-[1.3rem] leading-tight font-medium whitespace-nowrap text-paper sm:text-[1.6rem]">
                    {big}
                  </strong>
                  {small}
                </li>
              ))}
            </ul>
          </div>
          <div data-parallax="110" data-parallax-start="top">
            <HeroLattice />
          </div>
        </Container>
      </header>

      <VelocityMarquee />

      {/* Sound familiar? */}
      <Section id="problem">
        <div className="flex items-end gap-4">
          <H2>Sound familiar?</H2>
          <QuestionScribble className="mb-1 h-14 w-14 shrink-0 md:h-20 md:w-20" />
        </div>
        <ul data-stagger className="mt-10 grid gap-4 md:grid-cols-3">
          {FAMILIAR.map((q, i) => (
            <li key={q.text} className="flex flex-col justify-between gap-8 rounded-[20px] border border-line bg-surface p-7">
              <p className="font-display text-[1.45rem] leading-[1.3] italic">&ldquo;{q.text}&rdquo;</p>
              <p className="flex items-center gap-2.5 text-[0.9rem] text-mute">
                <Dot tone={(["apricot", "lilac", "mint"] as const)[i % 3]} />
                {q.who}
              </p>
            </li>
          ))}
        </ul>
        <p data-up className="mt-8 max-w-[56ch] text-soft">
          Four in five students we asked said something like this. They weren&apos;t short on ideas. They just didn&apos;t
          know who to ask, or what to say.{" "}
          <Link href="/survey" className="text-apricot underline decoration-apricot/40 underline-offset-4 hover:decoration-apricot">
            See what the survey told us
          </Link>
        </p>
      </Section>

      {/* How it works: eight flaps, dealt in as you scroll */}
      <WeekFlaps />

      {/* What's different + what you leave with */}
      <Section>
        <H2 className="max-w-[20ch]">No lab. Real data. Someone in your corner.</H2>
        <ul data-stagger className="mt-10 grid gap-4 md:grid-cols-3">
          {DIFFERENT.map((d, i) => (
            <li key={d.title} className="rounded-[20px] border border-line bg-surface p-7">
              {[<DeskIcon key="d" className="h-14 w-14" />, <ReplyIcon key="r" className="h-14 w-14" />, <QuestionScribble key="q" className="h-14 w-14" />][i]}
              <h3 className="font-display mt-5 text-[1.5rem] leading-tight font-medium">{d.title}</h3>
              <p className="mt-2 text-soft">{d.text}</p>
            </li>
          ))}
        </ul>
        <div data-up className="mt-4 rounded-[20px] border border-line bg-surface p-7">
          <p className="font-medium text-lilac">Every week ends with</p>
          <h3 className="font-display mt-2 text-[1.5rem] leading-tight font-medium">A Paper of the Week.</h3>
          <p className="mt-2 text-soft">A short look at a study that sounds silly but is completely real.</p>
        </div>
        <div data-up className="mt-10 flex flex-col gap-4 md:flex-row md:items-center md:gap-8">
          <p className="shrink-0 font-medium text-paper">You finish with:</p>
          <ul className="flex flex-wrap gap-2">
            {OUTPUTS.map((o) => (
              <li key={o.title} className="rounded-full border border-line bg-surface px-4 py-2 text-[0.95rem] text-soft">
                {o.title}
              </li>
            ))}
          </ul>
        </div>
      </Section>

      {/* Founder */}
      <Section id="founder">
        <div className="grid items-center gap-10 md:grid-cols-[auto_1fr] md:gap-14">
          <div data-up className="relative mx-auto grid size-[150px] place-items-center md:mx-0 rounded-full border border-line bg-surface md:size-[190px]">
            <DashedRing className="pointer-events-none absolute -inset-3 h-[calc(100%+24px)] w-[calc(100%+24px)]" />
            <LogoMark className="w-[58%] opacity-80" />
          </div>
          <div>
            <p className="font-medium text-apricot">Why Lattic exists</p>
            <H2 className="mt-3 max-w-[22ch]">Started by a student who figured it out the hard way.</H2>
            <Lede className="max-w-[54ch]">
              Lattic was started by a high school student who has already published a research paper. It&apos;s the help
              they wish they&apos;d had at the start.
            </Lede>
            <ButtonLink href="/founder" variant="quiet" className="mt-7">
              Meet the founder
            </ButtonLink>
          </div>
        </div>
      </Section>

      {/* Mentors */}
      <Section id="mentors">
        <div className="grid items-end gap-8 md:grid-cols-[1.3fr_1fr] md:gap-16">
          <div>
            <p className="font-medium text-lilac">For undergrad and master&apos;s students</p>
            <H2 className="mt-3 max-w-[20ch]">1 to 1.5 hours a week. One small pod.</H2>
            <Lede>Give written feedback, sign off your pod&apos;s questions, then teach a few sessions. We give you a session kit for every lesson.</Lede>
          </div>
          <div className="flex flex-wrap gap-3 md:justify-end">
            <ButtonLink href="/join?tab=mentor">Apply to mentor</ButtonLink>
            <ButtonLink href="/mentors" variant="quiet">
              What it involves
            </ButtonLink>
          </div>
        </div>
      </Section>

      {/* FAQ */}
      <Section id="faq">
        <div className="grid gap-10 md:grid-cols-[1fr_1.6fr] md:gap-16">
          <div>
            <H2>Questions, answered.</H2>
            <p data-up className="mt-4 text-mute">Tap a question to open it.</p>
          </div>
          <div data-up>
            <ExpandableCardDemo />
          </div>
        </div>
      </Section>

      <WaitlistCta />
      <ScrollFx />
    </>
  );
}
