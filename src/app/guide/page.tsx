import type { Metadata } from "next";
import { CopyBox, GuideProgress, QuestionBuilder, StepTick } from "@/components/guide";
import { ButtonLink, Container, Section } from "@/components/primitives";
import { HeroLight } from "@/components/hero-light";
import { ScrollFx } from "@/components/motion/scroll-fx";

export const metadata: Metadata = {
  title: "How to start a research project",
  description: "A free step-by-step guide for high school students: find a question, read your first papers, collect data without a lab and write to someone who can help.",
  alternates: { canonical: "/guide" },
};

const TITLES = ["Notice something", "Make it a question", "See what's known", "Pick a no-lab method", "Keep people safe", "Ask one person"];

const EMAIL = `Subject: One question about your paper on [topic]

Dear Dr [surname],

I'm [first name], a Grade [number] student. I read your paper, "[title]", because I'm trying to find out [your question].

I understood [one thing you learned]. I got stuck on [one specific thing].

Could you tell me [one question they can answer in two lines]?

Thank you for your time,
[first name]`;

function Out({ href, children }: { href: string; children: React.ReactNode }) {
  return <a href={href} target="_blank" rel="noopener noreferrer" className="text-apricot underline decoration-apricot/40 underline-offset-4 hover:decoration-apricot">{children}</a>;
}

function Step({ n, tick, children }: { n: number; tick: string; children: React.ReactNode }) {
  return (
    <section id={`step-${n}`} aria-labelledby={`step-${n}-title`} className="scroll-mt-24 border-t border-line py-12 first:border-t-0 first:pt-0 md:py-16">
      <p className="font-medium text-apricot">Step {n}</p>
      <h2 id={`step-${n}-title`} className="font-display mt-2 text-[clamp(1.8rem,3.4vw,2.6rem)] leading-[1.08] font-medium">{TITLES[n - 1]}</h2>
      <div className="mt-4 grid max-w-[62ch] gap-4 text-soft [&_strong]:font-semibold [&_strong]:text-paper">{children}</div>
      <StepTick n={n} label={tick} />
    </section>
  );
}

export default function GuidePage() {
  return (
    <>
      <header className="relative overflow-hidden pt-10 pb-14 md:pt-16 md:pb-20">
        <HeroLight intensity={0.7} />
        <Container className="relative">
          <h1 className="font-display max-w-[15ch] text-[clamp(2.6rem,6vw,5rem)] leading-[1.02] font-normal tracking-[-0.015em]">How to start a research project.</h1>
          <p className="mt-6 max-w-[50ch] text-[1.15rem] text-[#cfd0d4]">
            Six steps, no lab, no contacts. It&apos;s free, and it was the thing students we surveyed wanted most.
          </p>
        </Container>
      </header>

      <div className="border-t border-line py-12 md:py-20">
        <Container className="grid gap-12 md:grid-cols-[250px_1fr] md:gap-20">
          <div className="md:sticky md:top-28 md:self-start"><GuideProgress titles={TITLES} /></div>
          <div className="min-w-0">
            <Step n={1} tick="I've picked one thing">
              <p>Don&apos;t start with a subject. Start with something that bugged you. Write down ten things you&apos;ve wondered about lately, even the silly ones.</p>
              <p>Good places to look: something a teacher said that didn&apos;t sound right, an argument with a friend, a rule at school nobody can explain, a pattern on your own street.</p>
              <p><strong>Then pick one.</strong> Choose the one you&apos;d still want to know the answer to next month.</p>
            </Step>

            <Step n={2} tick="I have a question I could test">
              <p>A topic is too big to answer. A question names what changes, what it might affect, and who you&apos;ll look at.</p>
              <ul className="grid gap-3 sm:grid-cols-2">
                <li className="rounded-[14px] border border-line p-4"><span className="block text-[0.9rem] text-mute">Too big</span><span className="mt-1 block text-paper">Is social media bad for teenagers?</span></li>
                <li className="rounded-[14px] border border-mint/40 bg-mint/[0.06] p-4"><span className="block text-[0.9rem] text-mint">You can test this</span><span className="mt-1 block text-paper">Does using a phone in bed change hours of sleep for Grade 10 students?</span></li>
              </ul>
              <QuestionBuilder />
              <p><strong>Check it.</strong> Can you count or measure both things? Can you reach those people or that data? Would either answer be interesting? If not, change one part and try again.</p>
            </Step>

            <Step n={3} tick="I've found five papers and read one">
              <p>Someone has probably studied something close to it. That&apos;s good: they&apos;ve shown you how. Search your question on <Out href="https://scholar.google.com">Google Scholar</Out>. For health and biology, try <Out href="https://pubmed.ncbi.nlm.nih.gov">PubMed</Out>. For physics, maths and computing, try <Out href="https://arxiv.org">arXiv</Out>.</p>
              <p>Find five papers, then read the closest one in three passes:</p>
              <ol className="grid gap-2">
                {["Title, summary and pictures. What did they ask, and what did they find?", "Introduction and conclusion. Why did it matter, and what are they unsure about?", "Method. How exactly did they do it, and could you do a smaller version?"].map((t, i) => (
                  <li key={t} className="grid grid-cols-[1.6rem_1fr] gap-2"><span className="font-semibold text-apricot tabular-nums">{i + 1}.</span>{t}</li>
                ))}
              </ol>
              <p>Paper behind a paywall? Look for a PDF link on the right of the Google Scholar result.</p>
            </Step>

            <Step n={4} tick="I know how I'll get my data">
              <p>You don&apos;t need a lab for any of these.</p>
              <dl className="grid gap-4">
                {([
                  ["Run a survey", "Best for what people do or think. Keep it under ten questions, and test it on three friends first."],
                  ["Use public data", <>Best for big patterns. Try <Out key="a" href="https://ourworldindata.org">Our World in Data</Out>, <Out key="b" href="https://data.worldbank.org">World Bank Open Data</Out> or <Out key="c" href="https://www.data.gov.in">data.gov.in</Out>.</>],
                  ["Write a short review", "Best when papers disagree. Compare what a handful of them found, and explain why they might differ."],
                  ["Write simple code", "Best for counting or simulating things you couldn't do by hand."],
                ] as [string, React.ReactNode][]).map(([t, d]) => (
                  <div key={t} className="grid gap-1 border-l-2 border-line pl-4 sm:grid-cols-[11rem_1fr] sm:gap-4">
                    <dt className="font-medium text-paper">{t}</dt>
                    <dd>{d}</dd>
                  </div>
                ))}
              </dl>
            </Step>

            <Step n={5} tick="My plan is safe and fair">
              <p>If people are part of your project, this comes before you collect anything.</p>
              <ul className="grid gap-2 [&_li]:ml-5 [&_li]:list-disc">
                <li>Tell people what it&apos;s for, and let them say no or stop at any time.</li>
                <li>Don&apos;t collect names, phone numbers, emails or anything that points to one person.</li>
                <li>Stay away from questions about illness, family problems, money or anything that could upset someone.</li>
                <li>Asking students? Get your school&apos;s permission, and show your questions to a teacher or parent first.</li>
              </ul>
            </Step>

            <Step n={6} tick="I've written my message">
              <p>Now you know who to ask: a teacher who likes the subject, a university student who studies it, or someone who wrote a paper you read. A paper&apos;s first page often has a contact email.</p>
              <p><strong>Ask one thing they can answer in two lines.</strong> &ldquo;Will you mentor me?&rdquo; is hard to say yes to. A specific question is easy.</p>
              <CopyBox text={EMAIL} label="Copy this email" />
              <p>No reply after a week? Send one short, polite follow-up, then try someone else. People are busy, and silence isn&apos;t a verdict on your idea.</p>
              <p>If you&apos;re under 18, tell a parent or teacher who you&apos;re writing to. Keep your address, phone number and school name out of it.</p>
            </Step>
          </div>
        </Container>
      </div>

      <Section>
        <div className="flex flex-col items-start gap-6 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="font-display max-w-[18ch] text-[clamp(2rem,4vw,3.25rem)] leading-[1.06] font-medium">Want a mentor for the rest?</h2>
            <p className="mt-3 max-w-[46ch] text-soft">Lattic takes you from a question to Demo Day in 8 weeks. The first cohort starts in April 2027 and is completely free.</p>
          </div>
          <ButtonLink href="/waitlist" className="shrink-0">Join the waitlist</ButtonLink>
        </div>
      </Section>
      <ScrollFx />
    </>
  );
}
