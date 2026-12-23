import type { Metadata } from "next";
import { Plus } from "lucide-react";
import { WaitlistHero } from "@/components/waitlist/waitlist-hero";
import { Container, H2, Section } from "@/components/primitives";
import { ScrollFx } from "@/components/motion/scroll-fx";
import { allCountries } from "@/lib/countries";

export const metadata: Metadata = {
  title: "Join the waitlist",
  alternates: { canonical: "/waitlist" },
  description: "Turn a question you can't stop thinking about into real research in 8 weeks, with a mentor. The first cohort is completely free.",
};

const EXAMPLES = [
  { type: "A survey", q: "Do students who keep their phone by the bed sleep less?", how: "Ask them, with a short anonymous form.", tone: "text-apricot" },
  { type: "Public data", q: "Do cities with more trees stay cooler in summer?", how: "Compare free data for 20 cities.", tone: "text-mint" },
  { type: "A short review", q: "Does music help you study, or just make it nicer?", how: "Read what papers found, and work out why they disagree.", tone: "text-sand" },
  { type: "Simple code", q: "Are school timetables fairer if a computer makes them?", how: "Write a small script that tries a thousand versions.", tone: "text-apricot" },
];

const ANSWERS = [
  ["Is it free?", "Yes. The first cohort is completely free."],
  ["Do I need experience?", "No. Bring a question you're curious about, and you'll learn the rest as you go."],
  ["Do I need a lab?", "No. Every project works from home: a survey, public data, a short literature review or simple code."],
  ["How are seats chosen?", "From applications, which open in January. Inviting friends lets you apply earlier, but it doesn't get you a seat."],
  ["What happens after I join?", "You'll get your own page and invite link now. Applications open in January, and you'll hear before the public does."],
  ["When does it start?", "The first cohort starts in April 2027 and runs for 8 weeks. We'll share the exact date once it's set."],
  ["I'm a parent. What should I know?", "Lattic is run by students and isn't part of any university. Joining the waitlist is free and isn't a commitment. Before any student under 18 gets a seat, we'll ask a parent or guardian to agree. Write to us any time at research.lattic@gmail.com."],
];

export default function WaitlistPage() {
  return (
    <>
      <WaitlistHero countries={allCountries()} />

      <Section>
        <H2>What could you research?</H2>
        <p data-up className="mt-4 max-w-[52ch] text-soft">Every project is one of four kinds, and none of them needs a lab. These are just examples. Yours starts with your question.</p>
        <ul data-stagger className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {EXAMPLES.map((e) => (
            <li key={e.q} className="flex flex-col rounded-[20px] border border-line bg-surface p-6">
              <p className={`text-[0.92rem] font-medium ${e.tone}`}>{e.type}</p>
              <p className="font-display mt-3 mb-6 text-[1.4rem] leading-[1.2] font-medium">{e.q}</p>
              <p className="mt-auto text-soft">{e.how}</p>
            </li>
          ))}
        </ul>
      </Section>

      <Section>
        <Container className="grid gap-10 px-0! md:grid-cols-[1fr_1.6fr] md:gap-16">
          <div>
            <H2>Quick answers.</H2>
            <p className="mt-4 text-soft">Something else? <a className="text-apricot underline decoration-apricot/40 underline-offset-4 hover:decoration-apricot" href="mailto:research.lattic@gmail.com">Write to us</a>.</p>
            <a href="#join" className="mt-8 hidden items-center justify-center rounded-xl bg-apricot px-6 py-4 leading-none font-semibold text-ink transition-colors hover:bg-[#ffc3a3] md:inline-flex">
              Join the waitlist
            </a>
          </div>
          <div className="divide-y divide-line border-y border-line">
            {ANSWERS.map(([q, a]) => (
              <details key={q} className="group">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 text-[1.08rem] font-medium text-paper [&::-webkit-details-marker]:hidden">
                  {q}
                  <Plus size={18} className="shrink-0 text-mute transition-transform duration-300 group-open:rotate-45" aria-hidden="true" />
                </summary>
                <p className="max-w-[60ch] pb-6 text-soft">{a}</p>
              </details>
            ))}
          </div>
        </Container>
        <a href="#join" className="mt-10 inline-flex w-full items-center justify-center rounded-xl bg-apricot px-6 py-4 leading-none font-semibold text-ink transition-colors hover:bg-[#ffc3a3] md:hidden">
          Join the waitlist
        </a>
      </Section>
      <ScrollFx />
    </>
  );
}
