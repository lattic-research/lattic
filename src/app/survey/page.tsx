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
  ShieldCheck,
} from "lucide-react";
import { CHARTS, KEY_NUMBERS } from "@/lib/content";

const METHOD = [
  {
    icon: ClipboardList,
    tone: "#FFB088",
    title: "We asked",
    text: "An anonymous online form for students in Grades 9 to 12. No names, no right answers.",
  },
  {
    icon: BookOpenText,
    tone: "#B9A8FF",
    title: "We read",
    text: "Every written answer, word for word. The quotes on this page are copied exactly as students typed them.",
  },
  {
    icon: Calculator,
    tone: "#7FE0BE",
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
    "What high school students in India told us about starting research, and how Lattic responds.",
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
              <h1 className="font-display mt-3 max-w-[16ch] text-[clamp(2.6rem,5.5vw,4.6rem)] leading-[1.02] font-normal">
                What high school students told us.
              </h1>
              <p className="mt-6 max-w-[60ch] text-[1.15rem] text-[#cfd0d4]">
                Before designing Lattic, we asked students in Grades 9 to 12
                where they get stuck with research. Every part of the program
                answers something they said.
              </p>
            </div>
            <SurveyField />
          </div>
          <ul className="mt-12 grid gap-px overflow-hidden rounded-[20px] border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
            {KEY_NUMBERS.map((k) => (
              <li key={k.value} className="bg-surface p-6">
                <p className="font-display text-[2.6rem] leading-none font-medium text-apricot">
                  {k.value}
                </p>
                <p className="mt-3 text-soft">{k.text}</p>
              </li>
            ))}
          </ul>
        </Container>
      </header>

      <Section id="explore">
        <H2>Each dot is one student.</H2>
        <Lede>
          Pick a question to see how the students we surveyed answered.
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
          A third have done or are doing a project. Another third seriously
          considered it and stopped at the starting line, and more than 1 in 5
          said it never occurred to them that school students could do research.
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
            <i aria-hidden="true" className="h-2.5 w-6 rounded-full bg-lilac" />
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
        <H2>Four in five get stuck before a mentor can say yes.</H2>
        <Lede>
          The problem usually isn&apos;t mentors ignoring students. It&apos;s
          not knowing who to write to, or what to ask. Even among students who
          had contacted a mentor, 41% still didn&apos;t know what to ask.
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
          you&apos;re placed in a small pod with a mentor matched to your field
          where possible, and in week 3 they sign off on your question.
        </Response>
      </Section>

      <Section id="school">
        <H2>Labs exist. Research teaching and lab projects are rare.</H2>
        <Lede>
          87% have no regular research teaching in their curriculum. 60% report
          a working school lab, yet only 12% of projects by students who did
          research used one. Having a school library made no difference to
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
        <H2>Seven in ten want hands-on tasks with feedback.</H2>
        <Lede>
          82% prefer to learn while doing a project, or a mix of doing and
          learning first. A step-by-step start guide was the most wanted
          feature: 71% gave it 5 out of 5.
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
          every session has a hands-on activity, from games to critiques, and
          your mentor gives written feedback on your work.
        </Response>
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
