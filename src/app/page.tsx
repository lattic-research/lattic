import type { Metadata } from "next";
import Image from "next/image";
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
import { siteUrl } from "@/lib/server/email";
import { DIFFERENT, FAMILIAR, FAQS, OUTPUTS, PROBLEM_NUMBERS } from "@/lib/content";

export const metadata: Metadata = { alternates: { canonical: "/" } };

export default function Home() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@graph": [
              { "@type": "Organization", name: "Lattic", url: siteUrl(), logo: `${siteUrl()}/logo.png`, email: "research.lattic@gmail.com" },
              { "@type": "FAQPage", mainEntity: FAQS.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a.join(" ") || f.short } })) },
            ],
          }).replace(/</g, "\\u003c"),
        }}
      />
      <Intro />

      {/* Hero */}
      <header className="relative overflow-hidden pt-10 pb-20 md:pt-14 md:pb-24">
        <HeroLight />
        <Container className="relative grid items-center gap-12 md:grid-cols-2">
          <div data-parallax="-70" data-parallax-start="top">
            <h1
              data-hero-title
              className="font-display max-w-[11ch] text-[clamp(3rem,6.6vw,5.8rem)] leading-none font-normal tracking-[-0.015em]"
            >
              Real research, with a mentor.
            </h1>
            <p data-hero-reveal className="mt-6 mb-8 max-w-[38ch] text-[1.18rem] text-[#cfd0d4]">
              Turn the question in your head into a project of your own. In 8 weeks you pick it, collect real data and
              show what you found at Demo Day. No lab needed.
            </p>
            <div data-hero-reveal className="flex flex-wrap gap-3 max-sm:gap-2.5 max-sm:[&_a]:px-4">
              <ButtonLink href="/waitlist">Join the waitlist</ButtonLink>
              <ButtonLink href="/#program" variant="quiet">
                See how it works
              </ButtonLink>
            </div>
            <ul data-hero-reveal className="mt-10 inline-grid grid-cols-[max-content_auto_auto] text-[0.85rem] text-mute sm:text-[0.92rem]">
              {[
                ["Grades 9–12", "no experience needed"],
                ["Online", "all 8 weeks"],
                ["Free", "first cohort, April 2027"],
              ].map(([big, small], i) => (
                <li key={big} className={i === 0 ? "pr-3 sm:pr-6" : "border-l border-line px-3 last:pr-0 sm:px-6"}>
                  <strong className="font-display block text-[1.08rem] leading-tight font-medium whitespace-nowrap text-paper min-[390px]:text-[1.3rem] sm:text-[1.6rem]">
                    {big}
                  </strong>
                  <span className={i === 0 ? "block max-w-[13ch] sm:max-w-none" : ""}>{small}</span>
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
                <Dot tone={(["apricot", "sand", "mint"] as const)[i % 3]} />
                {q.who}
              </p>
            </li>
          ))}
        </ul>
        <ul data-stagger className="mt-12 grid gap-8 border-t border-line pt-10 md:grid-cols-3 md:gap-10">
          {PROBLEM_NUMBERS.map((k) => (
            <li key={k.value}>
              <p data-count className="font-display text-[clamp(3rem,5vw,4.2rem)] leading-none font-medium text-apricot">{k.value}</p>
              <p className="mt-3 max-w-[30ch] text-soft">of students we surveyed {k.text}.</p>
            </li>
          ))}
        </ul>
        <p data-up className="mt-10 max-w-[56ch] text-soft">
          They aren&apos;t being turned down by mentors. They never start.{" "}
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
          <p className="font-medium text-sand">Every session ends with</p>
          <h3 className="font-display mt-2 text-[1.5rem] leading-tight font-medium">A Paper of the Week.</h3>
          <p className="mt-2 text-soft">A short look at a study that sounds silly but is completely real.</p>
        </div>
        <div data-up className="mt-10 flex flex-col gap-4 md:flex-row md:items-center md:gap-8">
          <p className="shrink-0 font-medium text-paper">You finish with:</p>
          <ul className="flex flex-wrap gap-2">
            {OUTPUTS.map((o) => (
              <li key={o} className="rounded-full border border-line bg-surface px-4 py-2 text-[0.95rem] text-soft">
                {o}
              </li>
            ))}
          </ul>
        </div>
      </Section>

      {/* Founder */}
      <Section id="founder">
        <div className="grid items-center gap-10 md:grid-cols-[auto_1fr] md:gap-14">
          <div data-up className="relative mx-auto grid size-[180px] place-items-center md:mx-0 rounded-full border border-line bg-surface md:size-[220px]">
            <DashedRing className="pointer-events-none absolute -inset-3 h-[calc(100%+24px)] w-[calc(100%+24px)]" />
            <Image src="/team/naman-home.jpg" alt="Naman Pareek looking through a microscope" width={440} height={440} sizes="(min-width: 768px) 220px, 180px" className="size-full rounded-full object-cover" />
          </div>
          <div>
            <p className="font-medium text-apricot">Why Lattic exists</p>
            <H2 className="mt-3 max-w-[22ch]">Started by a student, for the ones who never got started.</H2>
            <Lede className="max-w-[54ch]">
              Naman Pareek is in Class 11. He saw how many students want to do research and never begin, so he started
              Lattic.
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
            <p className="font-medium text-sand">For undergrad and master&apos;s students</p>
            <H2 className="mt-3 max-w-[20ch]">Got about an hour a week? Mentor a pod.</H2>
            <Lede>It takes about 1 to 1.5 hours a week. You give your pod written feedback, sign off their questions and teach one session you choose, with a ready-made kit.</Lede>
          </div>
          <div className="flex flex-wrap gap-3 max-sm:gap-2.5 max-sm:[&_a]:px-4 md:justify-end">
            <ButtonLink href="/mentors#apply">Become a mentor</ButtonLink>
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
