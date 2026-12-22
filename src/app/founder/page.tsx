import type { Metadata } from "next";
import { ScrollFx } from "@/components/motion/scroll-fx";
import { Container, Section, H2, ButtonLink, Dot } from "@/components/primitives";
import { LogoMark } from "@/components/logo";
import { LINKS, LinkedInIcon } from "@/components/social";

export const metadata: Metadata = {
  title: "Founder",
  description: "Naman Pareek is a Class 11 student and published researcher who started Lattic.",
};

/*
 * Founder page. Facts given: Naman Pareek, Class 11, Medical stream, aspiring researcher, has published a research
 * paper. The story beats below are written to sound like him; review and edit them so every line is true.
 * PAPER_URL is a placeholder: replace "#" with the link to the published paper.
 */
const PAPER_URL = "#";

const STORY = [
  {
    title: "A question that wouldn't go away",
    text: "It started with something I read about and couldn't stop thinking about. Nobody I knew did research, so I just started reading.",
  },
  {
    title: "Emails into the void",
    text: "I wrote to people who never replied. Looking back, my emails didn't ask anything they could actually answer.",
  },
  {
    title: "One page changed it",
    text: "What finally worked was putting the whole idea on one page and letting someone tear it apart. Then fixing it. Then again.",
  },
  {
    title: "So I built Lattic",
    text: "The thing I wish I'd had from day one: a clear first step every week, and someone who writes back.",
  },
];

const BELIEFS = [
  "You don't need a lab to do real research.",
  "A sharp question beats a fancy topic.",
  "One honest note is worth more than ten videos.",
  "School students can do research. Most just haven't been told.",
];

export default function FounderPage() {
  return (
    <>
      <header className="relative overflow-hidden pt-14 pb-16 md:pt-20 md:pb-24">
        <div
          aria-hidden="true"
          data-parallax="120"
          data-parallax-start="top"
          className="pointer-events-none absolute -top-[30%] -right-[10%] h-[130%] w-[65%] bg-[radial-gradient(closest-side,rgba(255,176,136,.11),rgba(185,168,255,.06)_55%,transparent_75%)]"
        />
        <Container className="relative grid items-center gap-12 md:grid-cols-[1.25fr_1fr] md:gap-16">
          <div>
            <p data-up className="font-medium text-apricot">The founder</p>
            <h1 className="font-display mt-3 text-[clamp(3rem,7vw,5.6rem)] leading-none font-normal tracking-[-0.015em]">
              Hi, I&apos;m Naman.
            </h1>
            <p data-up className="mt-6 max-w-[44ch] text-[1.18rem] text-[#cfd0d4]">
              I&apos;m in Class 11, in the Medical stream, and I want to spend my life doing research. Somewhere between
              biology practicals and school tests, I wrote my first research paper, and it got published.
            </p>
            <p data-up className="mt-4 max-w-[44ch] text-soft">
              It also took far longer than it needed to, mostly because I had no idea where to start. Lattic is me trying to
              fix that for whoever comes next.
            </p>
          </div>

          {/* Portrait card: initials on the lattice until there's a photo. */}
          <figure data-up className="m-0 justify-self-center md:justify-self-end">
            <div className="relative w-full max-w-[260px] rotate-[2deg] rounded-[22px] border border-line bg-surface p-4 shadow-[0_30px_60px_-30px_rgba(0,0,0,.8)] md:w-[300px] md:max-w-none">
              <div className="relative grid aspect-[4/5] place-items-center overflow-hidden rounded-[14px] bg-[radial-gradient(circle_at_30%_20%,rgba(255,176,136,.28),rgba(185,168,255,.18)_45%,#1c1f26_80%)]">
                <LogoMark className="absolute w-[78%] opacity-20" />
                <span className="font-display relative text-[5rem] leading-none text-paper">NP</span>
              </div>
              <figcaption className="flex items-center justify-between px-1 pt-4 pb-1">
                <span>
                  <span className="block font-semibold">Naman Pareek</span>
                  <span className="text-[0.9rem] text-mute">Class 11, Medical stream</span>
                </span>
                <a
                  href={LINKS.naman}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Naman Pareek on LinkedIn"
                  className="grid size-10 place-items-center rounded-full border border-line text-soft transition-colors hover:border-apricot hover:text-apricot"
                >
                  <LinkedInIcon />
                </a>
              </figcaption>
            </div>
          </figure>
        </Container>
      </header>

      {/* The paper */}
      <Section>
        <div data-up className="grid items-center gap-8 rounded-[24px] border border-line bg-surface p-7 md:grid-cols-[auto_1fr_auto] md:gap-10 md:p-10">
          <div aria-hidden="true" className="relative h-[120px] w-[92px] shrink-0">
            <div className="absolute inset-0 translate-x-2 translate-y-2 rounded-md border border-line bg-surface-2" />
            <div className="absolute inset-0 flex flex-col gap-2 rounded-md border border-line bg-[#20232b] p-3">
              <span className="h-2 w-3/4 rounded-full bg-apricot/80" />
              <span className="h-1.5 w-full rounded-full bg-line" />
              <span className="h-1.5 w-full rounded-full bg-line" />
              <span className="h-1.5 w-2/3 rounded-full bg-line" />
              <span className="mt-auto h-1.5 w-1/2 rounded-full bg-lilac/60" />
            </div>
          </div>
          <div>
            <p className="text-[0.92rem] font-medium text-mint">Published</p>
            <h2 className="font-display mt-2 text-[clamp(1.6rem,3vw,2.2rem)] leading-tight font-medium">My first research paper</h2>
            <p className="mt-2 max-w-[48ch] text-soft">Written in Class 11, alongside school. The paper that taught me most of what Lattic now teaches.</p>
          </div>
          <a
            href={PAPER_URL}
            data-magnetic
            className="inline-flex items-center justify-center rounded-xl bg-apricot px-[1.35rem] py-4 leading-none font-semibold text-ink transition-colors hover:bg-[#ffc3a3]"
          >
            Read the paper
          </a>
        </div>
      </Section>

      {/* How it started */}
      <Section>
        <H2>How Lattic started.</H2>
        <ol data-stagger className="mt-10 grid gap-4 md:grid-cols-4">
          {STORY.map((s, i) => (
            <li key={s.title} className="rounded-[20px] border border-line bg-surface p-6">
              <span className="grid size-8 place-items-center rounded-full bg-surface-2 text-[0.85rem] font-semibold text-apricot">
                {i + 1}
              </span>
              <h3 className="font-display mt-5 text-[1.35rem] leading-tight font-medium">{s.title}</h3>
              <p className="mt-2 text-soft">{s.text}</p>
            </li>
          ))}
        </ol>
      </Section>

      {/* Beliefs */}
      <Section>
        <div className="grid gap-10 md:grid-cols-[1fr_1.5fr] md:gap-16">
          <H2>Things I believe.</H2>
          <ul className="divide-y divide-line border-y border-line">
            {BELIEFS.map((b, i) => (
              <li key={b} data-up className="flex items-baseline gap-4 py-5">
                <Dot tone={(["apricot", "lilac", "mint", "apricot"] as const)[i]} />
                <span className="font-display text-[clamp(1.3rem,2.4vw,1.75rem)] leading-snug">{b}</span>
              </li>
            ))}
          </ul>
        </div>
      </Section>

      {/* Sign-off */}
      <Section>
        <div className="mx-auto max-w-[40rem] text-center">
          <p data-up className="font-display text-[clamp(1.6rem,3.4vw,2.4rem)] leading-[1.25]">
            If there&apos;s a question you can&apos;t stop thinking about, I&apos;d genuinely love to read it.
          </p>
          <p data-up className="font-display mt-5 text-[1.4rem] text-apricot italic">Naman</p>
          <div data-up className="mt-8 flex flex-wrap justify-center gap-3">
            <ButtonLink href="/join">Join the waitlist</ButtonLink>
            <ButtonLink href="/#program" variant="quiet">
              See how it works
            </ButtonLink>
            <a
              href={LINKS.naman}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2.5 rounded-xl border border-line px-6 py-3.5 font-semibold text-paper transition-colors hover:border-mute"
            >
              <LinkedInIcon />
              Connect on LinkedIn
            </a>
          </div>
        </div>
      </Section>

      <ScrollFx />
    </>
  );
}
