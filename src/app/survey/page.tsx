import type { Metadata } from "next";
import Link from "next/link";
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
  ShieldCheck,
} from "lucide-react";
import { CHARTS, KEY_NUMBERS, SURVEY_LIMITS } from "@/lib/content";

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

function Response({ children }: { children: React.ReactNode }) {
  return (
    <p className="mt-6 max-w-[62ch] rounded-xl border border-mint/25 bg-mint/[0.08] px-[18px] py-4 text-[#dff6ee]">
      <strong className="font-semibold text-mint">How Lattic helps: </strong>
      {children}
    </p>
  );
}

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
                where they get stuck with research. It was a small survey, and{" "}
                <a href="#limits" className="text-apricot underline decoration-apricot/40 underline-offset-4 hover:decoration-apricot">
                  here&apos;s what it can&apos;t tell you
                </a>
                .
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

      <Section id="gap">
        <H2>Over half have never started a research project.</H2>
        <Lede>
          Of the students we surveyed, 35% have done or are doing a project.
          Another 33% considered it and never started, and 22% said it never
          occurred to them that school students could do research.
        </Lede>
        <p className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-[0.92rem] text-mute">
          <span className="inline-flex items-center gap-2">
            <i
              aria-hidden="true"
              className="h-2.5 w-6 rounded-full bg-apricot"
            />
            What Lattic is built around
          </span>
          <span className="inline-flex items-center gap-2">
            <i aria-hidden="true" className="h-2.5 w-6 rounded-full bg-[#77756f]" />
            Other answers
          </span>
        </p>
        <div className="mt-10 grid gap-5 lg:grid-cols-2">
          <BarChart
            title="Where students are with research"
            bars={CHARTS.segments}
          />
          <BarChart
            title="What stops them improving their research skills"
            note="Students could pick more than one."
            bars={CHARTS.improveBarriers}
          />
        </div>
        <Response>
          one small step a week instead of one big, open goal, starting with a
          problem you&apos;ve actually noticed.
        </Response>
      </Section>

      <Section id="mentors">
        <H2>The first message is the hard part.</H2>
        <Lede>
          80% of students we surveyed don&apos;t know who to contact or what to
          ask. Only 13% said a mentor never replied. Even among those who had
          contacted a mentor, 41% still didn&apos;t know what to ask.
        </Lede>
        <div className="mt-10 grid gap-5 lg:grid-cols-2">
          <BarChart
            title="Biggest challenge in connecting with a mentor"
            bars={CHARTS.challenge}
          />
          <BarChart
            title="Have you ever reached out to a teacher, professor or professional?"
            bars={CHARTS.outreach}
          />
          <div className="lg:col-span-2">
            <BarChart
              title="Share who have done or are doing research"
              note="Students who had contacted a mentor were 2.4 times as likely to have done research. This is a link, not proof of cause: students already doing research also have more reason to write to mentors."
              bars={CHARTS.didResearch}
            />
          </div>
        </div>
        <Response>
          you don&apos;t have to find a mentor yourself. You join a small pod
          that already has one, and in week 3 they sign off on your question.
        </Response>
      </Section>

      <Section id="school">
        <H2>Plenty of labs. Not much research teaching.</H2>
        <Lede>
          87% of students we surveyed have no regular research teaching at
          school. 60% have a working school lab, yet only 12% of those who had
          done research used one. Having a school library made no difference to
          feeling short of good resources (52% with a library, 53% without).
        </Lede>
        <div className="mt-10 grid gap-5 lg:grid-cols-2">
          <BarChart
            title="Is research methodology taught at your school?"
            bars={CHARTS.methodology}
          />
          <BarChart
            title="Project types among students who have done research"
            note="Only students who have done research. They could pick more than one type."
            bars={CHARTS.projectTypes}
          />
        </div>
        <Response>
          four no-lab project types (surveys, public data, short literature
          reviews and simple code), and a whole week on reading a real paper.
        </Response>
      </Section>

      <Section id="wants">
        <H2>They want to learn by doing.</H2>
        <Lede>
          70% of students we surveyed learn best with hands-on tasks and
          feedback. The feature they wanted most was a step-by-step start guide:
          71% gave it 5 out of 5.
        </Lede>
        <div className="mt-10 grid gap-5 lg:grid-cols-2">
          <BarChart
            title="How useful would these features be?"
            note="Average score out of 5."
            bars={CHARTS.features}
            max={5 * 20}
          />
          <BarChart
            title="How students want to learn"
            note="Students could pick more than one."
            bars={CHARTS.formats}
          />
          <BarChart
            title="Skills students most want to improve"
            note="Students picked up to three."
            bars={CHARTS.skills}
          />
          <BarChart
            title="How students try to improve today"
            note="Students could pick more than one."
            bars={CHARTS.methods}
          />
        </div>
        <Response>
          every session has a hands-on activity, and your mentor gives written
          feedback on your work. And since you asked for a start guide,{" "}
          <Link href="/guide" className="text-paper underline decoration-mint/60 underline-offset-4 hover:decoration-mint">
            we wrote one
          </Link>
          .
        </Response>
      </Section>

      <Section id="limits">
        <div className="grid gap-10 md:grid-cols-[1fr_1.6fr] md:gap-16">
          <div>
            <H2>What this survey can&apos;t tell you.</H2>
            <p data-up className="mt-4 max-w-[36ch] text-mute">Good research says where it&apos;s weak. Here&apos;s where ours is.</p>
          </div>
          <dl className="divide-y divide-line border-y border-line">
            {SURVEY_LIMITS.map(([t, d]) => (
              <div key={t} className="grid gap-1 py-5 sm:grid-cols-[13rem_1fr] sm:gap-6">
                <dt className="font-medium text-paper">{t}</dt>
                <dd className="text-soft">{d}</dd>
              </div>
            ))}
          </dl>
        </div>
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
