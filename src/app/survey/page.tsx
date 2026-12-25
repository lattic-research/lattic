import type { Metadata } from "next";
import { ScrollFx } from "@/components/motion/scroll-fx";
import {
  Container,
  Section,
  H2,
  Lede,
  ButtonLink,
} from "@/components/primitives";
import { BarChart } from "@/components/bar-chart";
import { SurveyLattice } from "@/components/survey-lattice";
import { SurveyField } from "@/components/survey-field";
import { HeroLight } from "@/components/hero-light";
import { QuoteSlider } from "@/components/quote-slider";
import { BarrierTabs } from "@/components/barrier-tabs";
import {
  ClipboardList,
  BookOpenText,
  Calculator,
  ChevronDown,
  ShieldCheck,
} from "lucide-react";
import { CHARTS, KEY_NUMBERS } from "@/lib/content";

const METHOD = [
  {
    icon: ClipboardList,
    tone: "#FFB088",
    title: "We asked",
    text: "An anonymous online form for students in Grades 9 to 12. No names and no wrong answers.",
  },
  {
    icon: BookOpenText,
    tone: "#E6D3A8",
    title: "We read",
    text: "Every written answer, word for word. The quotes on this page are copied exactly as students typed them.",
  },
  {
    icon: Calculator,
    tone: "#93CDB6",
    title: "We counted",
    text: "Every number comes straight from the responses, not from estimates or guesses.",
  },
  {
    icon: ShieldCheck,
    tone: "#FFB088",
    title: "We checked",
    text: "We tested every comparison against chance, and only kept the ones that held up.",
  },
];

export const metadata: Metadata = {
  title: "Survey",
  description:
    "What the high school students we surveyed told us about starting research, and how Lattic responds.",
  alternates: { canonical: "/survey" },
};

export default function SurveyPage() {
  return (
    <>
      <header className="relative overflow-hidden pt-14 pb-16 md:pt-20">
        <HeroLight intensity={0.85} />
        <Container className="relative">
          <div className="grid items-center gap-12 md:grid-cols-[1.15fr_1fr]">
            <div>
              <p className="text-apricot">
                Anonymous survey, August to September 2026
              </p>
              <h1 className="font-display mt-3 max-w-[17ch] text-[clamp(2.5rem,5.2vw,4.4rem)] leading-[1.02] font-normal">
                What the students we surveyed told us.
              </h1>
              <p className="mt-6 max-w-[60ch] text-[1.15rem] text-[#cfd0d4]">
                Before designing Lattic, we asked students in Grades 9 to 12
                where they get stuck with research. Every part of
                the program answers something they said.
              </p>
            </div>
            <SurveyField />
          </div>
          <p className="mt-12 font-medium text-paper">Of the students we surveyed:</p>
          <ul className="mt-4 grid grid-cols-2 gap-px overflow-hidden rounded-[20px] border border-line bg-line lg:grid-cols-3">
            {KEY_NUMBERS.map((k) => (
              <li key={k.value} className="bg-surface p-4 sm:p-6">
                <p className="font-display text-[2.6rem] leading-none font-medium text-apricot">
                  {k.value}
                </p>
                <p className="mt-2.5 text-[0.95rem] leading-snug text-soft sm:mt-3 sm:text-base sm:leading-relaxed">{k.text}</p>
              </li>
            ))}
          </ul>
        </Container>
      </header>

      <Section id="explore">
        <H2>Picture them as 100 students.</H2>
        <Lede>
          Each dot is about 1% of the students we surveyed. Pick a question to see how they answered.
        </Lede>
        <SurveyLattice />
      </Section>

      <Section>
        <QuoteSlider />
      </Section>

      <Section id="barriers">
        <H2>How their answers shaped Lattic.</H2>
        <Lede>
          Pick a barrier to see what students told us and what we built in
          response.
        </Lede>
        <BarrierTabs />
      </Section>

      <Section id="numbers">
        <H2>The answers that mattered most.</H2>
        <Lede>Of the students we surveyed. Orange marks the answers Lattic is built around.</Lede>
        <div className="mt-10 grid gap-5 lg:grid-cols-2">
          <BarChart title="Biggest challenge in connecting with a mentor" bars={CHARTS.challenge} />
          <BarChart title="What stops them improving their research skills" note="Students could pick more than one." bars={CHARTS.improveBarriers} />
          <BarChart title="Is research methodology taught at your school?" bars={CHARTS.methodology} />
          <BarChart title="How students want to learn" note="Students could pick more than one." bars={CHARTS.formats} />
        </div>
        <details className="group mt-6 rounded-[20px] border border-line">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded-[20px] px-6 py-5 font-semibold text-paper transition-colors hover:text-apricot md:px-8 [&::-webkit-details-marker]:hidden">
            See the other charts
            <ChevronDown size={20} aria-hidden="true" className="shrink-0 transition-transform group-open:rotate-180" />
          </summary>
          <div className="grid gap-5 px-3 pb-3 sm:px-5 sm:pb-5 lg:grid-cols-2">
            <BarChart still title="Where students are with research" bars={CHARTS.segments} />
            <BarChart still title="Have you ever reached out to a teacher, professor or professional?" bars={CHARTS.outreach} />
            <BarChart
              still
              title="Share who have done or are doing research"
              note="Students who had contacted a mentor were 2.4 times as likely to have done research. This is a link, not proof of cause: students already doing research also have more reason to write to mentors."
              bars={CHARTS.didResearch}
            />
            <BarChart
              still
              title="Project types among students who have done research"
              note="Only students who have done research. They could pick more than one type."
              bars={CHARTS.projectTypes}
            />
            <BarChart still title="How useful would these features be?" note="Average score out of 5." bars={CHARTS.features} max={5 * 20} />
            <BarChart still title="Skills students most want to improve" note="Students could pick more than one." bars={CHARTS.skills} />
            <BarChart still title="How students try to improve today" note="Students could pick more than one." bars={CHARTS.methods} />
          </div>
        </details>
      </Section>

      <Section id="method">
        <div className="grid gap-10 md:grid-cols-[1fr_1.6fr] md:items-end md:gap-16">
          <div>
            <p className="font-medium text-apricot">Behind the numbers</p>
            <H2 className="mt-3">How we ran it.</H2>
          </div>
          <Lede className="md:mt-0">
            Before building anything, we asked students where they get stuck.
            Here&apos;s how we turned their answers into this page.
          </Lede>
        </div>
        <ol data-stagger className="relative mt-12 grid gap-4 md:grid-cols-4">
          {METHOD.map((m, i) => (
            <li
              key={m.title}
              className="relative rounded-[20px] border border-line bg-surface p-6"
            >
              <div className="flex items-center justify-between">
                <span
                  className="grid size-12 place-items-center rounded-2xl"
                  style={{
                    background: `color-mix(in srgb, ${m.tone} 16%, transparent)`,
                    color: m.tone,
                  }}
                >
                  <m.icon size={22} strokeWidth={1.8} aria-hidden="true" />
                </span>
                <span className="font-display text-[2rem] leading-none text-line">
                  {i + 1}
                </span>
              </div>
              <h3 className="font-display mt-6 text-[1.4rem] leading-tight font-medium">
                {m.title}
              </h3>
              <p className="mt-2 text-soft">{m.text}</p>
            </li>
          ))}
        </ol>
        <p data-up className="mt-8 text-mute">
          Want to see the exact questions we asked?{" "}
          <a
            href="mailto:research.lattic@gmail.com"
            className="text-apricot underline decoration-apricot/40 underline-offset-4 hover:decoration-apricot"
          >
            research.lattic@gmail.com
          </a>
        </p>
      </Section>

      <Section>
        <div className="flex flex-col items-start gap-6 md:flex-row md:items-center md:justify-between">
          <H2>Built from what students asked for.</H2>
          <div className="flex flex-wrap gap-3">
            <ButtonLink href="/waitlist">Join the waitlist</ButtonLink>
            <ButtonLink href="/#program" variant="quiet">
              See how the 8 weeks run
            </ButtonLink>
          </div>
        </div>
      </Section>
      <ScrollFx />
    </>
  );
}
