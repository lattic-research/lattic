import type { Metadata } from "next";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { HeroLight } from "@/components/hero-light";
import { ScrollFx } from "@/components/motion/scroll-fx";
import { ButtonLink, Container, H2, Section } from "@/components/primitives";
import { MythCheck, QuestionBuilder } from "@/components/research";
import { MINDSET, RESEARCH_FACTS } from "@/lib/content";

export const metadata: Metadata = {
  title: "What is research?",
  description: "What research really is, in plain words: surprising true stories, the myths most students believe, and how researchers think.",
  alternates: { canonical: "/what-is-research" },
};

const TAG = ["text-apricot", "text-mint", "text-sand", "text-apricot"];

export default function WhatIsResearchPage() {
  return (
    <>
      <header className="relative overflow-hidden pt-10 pb-16 md:pt-16 md:pb-24">
        <HeroLight intensity={0.8} />
        <Container className="relative">
          <h1 className="font-display max-w-[12ch] text-[clamp(3rem,7.4vw,6.2rem)] leading-[0.98] font-normal tracking-[-0.02em]">What is research?</h1>
          <p className="mt-7 max-w-[46ch] text-[clamp(1.15rem,1.9vw,1.4rem)] leading-relaxed text-[#cfd0d4]">
            Asking a question nobody around you can answer, then finding out in a way other people can check.
          </p>
          <p className="mt-4 max-w-[46ch] text-soft">That&apos;s it. No white coat needed.</p>
        </Container>
      </header>

      <Section>
        <H2>Looking it up isn&apos;t the same thing.</H2>
        <div data-stagger className="mt-10 grid gap-4 md:grid-cols-2">
          <div className="rounded-[20px] border border-line p-6 md:p-8">
            <h3 className="font-semibold text-mute">Looking it up</h3>
            <p className="font-display mt-3 text-[clamp(1.4rem,2.4vw,1.8rem)] leading-snug">&ldquo;How many hours should teenagers sleep?&rdquo;</p>
            <p className="mt-4 text-soft">Someone already found out. You read their answer.</p>
          </div>
          <div className="rounded-[20px] border border-apricot/40 bg-apricot/[0.06] p-6 md:p-8">
            <h3 className="font-semibold text-apricot">Research</h3>
            <p className="font-display mt-3 text-[clamp(1.4rem,2.4vw,1.8rem)] leading-snug">&ldquo;Do students at my school sleep less in exam month?&rdquo;</p>
            <p className="mt-4 text-soft">Nobody knows yet. You&apos;d have to ask, count and find out.</p>
          </div>
        </div>
      </Section>

      <Section id="facts">
        <H2>True stories that sound made up.</H2>
        <ul data-stagger className="mt-10 grid gap-4 md:grid-cols-2">
          {RESEARCH_FACTS.map((f, i) => (
            <li key={f.href} className="flex flex-col rounded-[20px] border border-line bg-surface p-6 md:p-8">
              <p className={`text-[0.95rem] font-medium ${TAG[i]}`}>{f.tag}</p>
              <h3 className="font-display mt-3 text-[clamp(1.45rem,2.4vw,1.85rem)] leading-[1.18] font-medium">{f.title}</h3>
              <p className="mt-4 mb-6 text-soft">{f.text}</p>
              <a href={f.href} target="_blank" rel="noopener noreferrer" className="mt-auto inline-flex w-fit items-center gap-1.5 py-1 text-[0.95rem] text-mute underline decoration-line underline-offset-4 transition-colors hover:text-paper">
                Source: {f.source}
                <ArrowUpRight size={15} aria-hidden="true" />
              </a>
            </li>
          ))}
        </ul>
      </Section>

      <Section id="myths">
        <H2>Myth or true?</H2>
        <p className="mt-4 max-w-[48ch] text-soft">Six things people believe about research. Guess before you see the answer.</p>
        <MythCheck />
      </Section>

      <Section id="mindset">
        <div className="grid gap-10 md:grid-cols-[1fr_1.7fr] md:gap-16">
          <div className="md:sticky md:top-28 md:self-start">
            <H2>The research mindset.</H2>
            <p className="mt-4 max-w-[34ch] text-soft">You don&apos;t need to know more than other people. You just swap one sentence for another.</p>
          </div>
          <ul className="divide-y divide-line border-y border-line">
            {MINDSET.map(([before, after, why]) => (
              <li key={after} data-up className="py-6">
                <p className="text-mute"><span className="sr-only">Instead of: </span>&ldquo;{before}&rdquo;</p>
                <p className="font-display mt-1.5 flex items-baseline gap-3 text-[clamp(1.4rem,2.6vw,1.9rem)] leading-snug text-paper">
                  <ArrowRight size={20} className="shrink-0 translate-y-0.5 text-apricot" aria-hidden="true" />
                  <span><span className="sr-only">Try: </span>{after}</span>
                </p>
                <p className="mt-2 pl-8 text-soft">{why}</p>
              </li>
            ))}
          </ul>
        </div>
      </Section>

      <Section id="try">
        <H2>Now try it.</H2>
        <p className="mt-4 max-w-[52ch] text-soft">Fill in three blanks and you have a question you could really test.</p>
        <QuestionBuilder />
      </Section>

      <Section>
        <div className="flex flex-col items-start gap-6 md:flex-row md:items-center md:justify-between">
          <div>
            <H2>Want to do it for real?</H2>
            <p className="mt-3 max-w-[46ch] text-soft">Lattic takes you from a question to Demo Day in 8 weeks, with a mentor.</p>
          </div>
          <ButtonLink href="/waitlist" className="shrink-0">Join the waitlist</ButtonLink>
        </div>
      </Section>
      <ScrollFx />
    </>
  );
}
