import type { Metadata } from "next";
import { Plus } from "lucide-react";
import { WaitlistHero } from "@/components/waitlist/waitlist-hero";
import { Container, H2, Section } from "@/components/primitives";
import { ScrollFx } from "@/components/motion/scroll-fx";
import { allCountries } from "@/lib/countries";

export const metadata: Metadata = {
  title: "Join the waitlist",
  description: "Turn a question you can't stop thinking about into real research in 8 weeks, with a mentor. The first cohort is completely free.",
};

const EXAMPLES = [
  { topic: "Mind and behaviour", q: "Does having a phone in your hand slow your reactions?", how: "Drop a ruler and measure how fast your friends catch it.", tone: "text-apricot" },
  { topic: "Environment", q: "Do cities with more trees stay cooler in summer?", how: "Compare free public data for 20 cities.", tone: "text-mint" },
  { topic: "School life", q: "Do hotter classrooms make it harder to focus?", how: "Log the temperature and run a short survey.", tone: "text-lilac" },
];

const ANSWERS = [
  ["Is it free?", "Yes. The first cohort is completely free."],
  ["Do I need experience?", "No. Bring a question you're curious about, and you'll learn the rest as you go."],
  ["Do I need a lab?", "No. Every project works from home: a survey, public data, a short literature review or simple code."],
  ["How are seats chosen?", "By your curiosity and your application, not your marks. Inviting friends lets you apply earlier, but it doesn't get you a seat."],
  ["What happens after I join?", "You'll get your own page and invite link now. Applications open in January, and you'll hear before the public does."],
  ["I'm a parent. What should I know?", "Lattic is run by students and isn't part of any university. Joining the waitlist is free and isn't a commitment. Before any student under 18 gets a seat, we'll ask a parent or guardian to agree. Write to us any time at research.lattic@gmail.com."],
];

export default function WaitlistPage() {
  return (
    <>
      <WaitlistHero countries={allCountries()} />

      <Section>
        <H2>What could you research?</H2>
        <ul data-stagger className="mt-10 grid gap-4 md:grid-cols-3">
          {EXAMPLES.map((e) => (
            <li key={e.q} className="flex flex-col rounded-[20px] border border-line bg-surface p-7">
              <p className={`text-[0.92rem] font-medium ${e.tone}`}>{e.topic}</p>
              <p className="font-display mt-3 mb-6 text-[1.5rem] leading-[1.2] font-medium">{e.q}</p>
              <p className="mt-auto text-soft">{e.how}</p>
            </li>
          ))}
        </ul>
      </Section>

      <Section>
        <Container className="grid gap-10 px-0! md:grid-cols-[1fr_1.6fr] md:gap-16">
          <H2>Quick answers.</H2>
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
        <a href="#join" className="mt-10 inline-flex w-full items-center justify-center rounded-xl bg-apricot px-6 py-4 leading-none font-semibold text-ink transition-colors hover:bg-[#ffc3a3] sm:w-auto">
          Join the waitlist
        </a>
      </Section>
      <ScrollFx />
    </>
  );
}
