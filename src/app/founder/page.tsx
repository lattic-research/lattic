import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ScrollFx } from "@/components/motion/scroll-fx";
import { Container, Section, H2, ButtonLink, Dot } from "@/components/primitives";
import { HeroLight } from "@/components/hero-light";
import { LogoMark } from "@/components/logo";
import { LINKS, LinkedInIcon } from "@/components/social";

export const metadata: Metadata = {
  title: "Founder",
  description: "Naman Pareek is a Class 11 student who started Lattic for students who want to do research and never get started.",
  alternates: { canonical: "/founder" },
};

/**
 * Naman's published paper. The site only says he has published once all three are filled in, because a claim like that
 * needs the title, where it appeared and a link. Example: { title: "…", where: "Journal name, 2026", url: "https://…" }
 */
const PAPER: { title: string; where: string; url: string } | null = null;

/** Naman's photo. Put a portrait in public/ (about 600 x 750) and write its name here, for example "/naman.jpg". */
const PHOTO: string | null = null;

const PROMISES = [
  ["Start with your own question", "Not a topic from a list. Something you've noticed and can't let go of."],
  ["No lab, no contacts needed", "If research only works for people who already know someone, most students never get a turn."],
  ["Honest feedback", "A mentor tells you what to fix while there's still time to fix it."],
  ["No big promises", "You'll do real work and learn how research is done. We won't promise you a published paper."],
] as const;

export default function FounderPage() {
  const photo = PHOTO as string | null;
  const paper = PAPER as { title: string; where: string; url: string } | null;
  return (
    <>
      <header className="relative overflow-hidden pt-14 pb-16 md:pt-20 md:pb-24">
        <HeroLight intensity={0.7} />
        <Container className="relative grid items-center gap-12 md:grid-cols-[1.25fr_1fr] md:gap-16">
          <div>
            <p data-up className="font-medium text-apricot">The founder</p>
            <h1 className="font-display mt-3 text-[clamp(3rem,7vw,5.6rem)] leading-none font-normal tracking-[-0.015em]">
              Hi, I&apos;m Naman.
            </h1>
            <p data-up className="mt-6 max-w-[44ch] text-[1.18rem] text-[#cfd0d4]">
              I&apos;m in Class 11. I started Lattic after seeing how many students want to do research and never get started.
            </p>
            <p data-up className="mt-4 max-w-[44ch] text-soft">
              They don&apos;t need more motivation. They need someone to ask, and a clear first step. That&apos;s what we&apos;re
              building.
            </p>
          </div>

          {/* Portrait card: initials on the lattice until there's a photo. */}
          <figure data-up className="m-0 justify-self-center md:justify-self-end">
            <div className="relative w-[260px] rotate-[2deg] rounded-[22px] border border-line bg-surface p-4 shadow-[0_30px_60px_-30px_rgba(0,0,0,.8)] md:w-[300px]">
              <div className="relative grid aspect-[4/5] place-items-center overflow-hidden rounded-[14px] bg-[radial-gradient(circle_at_30%_20%,rgba(255,176,136,.28),rgba(230,211,168,.14)_45%,#1c1f26_80%)]">
                {photo ? (
                  <Image src={photo} alt="Naman Pareek" fill sizes="300px" className="object-cover" priority />
                ) : (
                  <>
                    <LogoMark className="absolute w-[78%] opacity-20" />
                    <span aria-hidden="true" className="font-display relative text-[5rem] leading-none text-paper">NP</span>
                  </>
                )}
              </div>
              <figcaption className="flex items-center justify-between px-1 pt-4 pb-1">
                <span>
                  <span className="block font-semibold">Naman Pareek</span>
                  <span className="text-[0.9rem] text-mute">Founder, Class 11</span>
                </span>
                <a
                  href={LINKS.naman}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Naman Pareek on LinkedIn"
                  className="grid size-11 place-items-center rounded-full border border-line text-soft transition-colors hover:border-apricot hover:text-apricot"
                >
                  <LinkedInIcon />
                </a>
              </figcaption>
            </div>
          </figure>
        </Container>
      </header>

      {/* The paper: hidden until its title, venue and link are filled in above. */}
      {paper && (
        <Section>
          <div data-up className="flex flex-col items-start justify-between gap-6 rounded-[24px] border border-line bg-surface p-7 md:flex-row md:items-center md:p-10">
            <div>
              <p className="text-[0.92rem] font-medium text-mint">Published in {paper.where}</p>
              <h2 className="font-display mt-2 max-w-[30ch] text-[clamp(1.5rem,2.6vw,2rem)] leading-tight font-medium">{paper.title}</h2>
            </div>
            <a href={paper.url} target="_blank" rel="noopener noreferrer" className="shrink-0 rounded-xl bg-apricot px-[1.35rem] py-4 leading-none font-semibold text-ink transition-colors hover:bg-[#ffc3a3]">
              Read the paper
            </a>
          </div>
        </Section>
      )}

      {/* Why */}
      <Section>
        <div className="grid items-center gap-10 md:grid-cols-[auto_1fr] md:gap-16">
          <p data-count className="font-display text-[clamp(5.5rem,14vw,11rem)] leading-[0.85] font-medium text-apricot">80%</p>
          <div>
            <H2 className="max-w-[24ch]">We asked students what stops them.</H2>
            <p data-up className="mt-4 max-w-[52ch] text-[1.1rem] text-soft">
              80% of students we surveyed don&apos;t know who to contact or what to ask when they want a research mentor.
              They aren&apos;t being turned down. They never start.
            </p>
            <Link data-up href="/survey" className="mt-5 inline-block text-apricot underline decoration-apricot/40 underline-offset-4 hover:decoration-apricot">
              See the survey
            </Link>
          </div>
        </div>
      </Section>

      <Section>
        <div className="grid gap-10 md:grid-cols-[1fr_1.5fr] md:gap-16">
          <H2>What Lattic stands for.</H2>
          <ul className="divide-y divide-line border-y border-line">
            {PROMISES.map(([title, text], i) => (
              <li key={title} data-up className="grid grid-cols-[12px_1fr] items-baseline gap-4 py-6">
                <Dot tone={(["apricot", "sand", "mint", "apricot"] as const)[i]} />
                <div>
                  <h3 className="font-display text-[clamp(1.3rem,2.4vw,1.7rem)] leading-snug">{title}</h3>
                  <p className="mt-1.5 max-w-[52ch] text-soft">{text}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </Section>

      {/* Sign-off */}
      <Section>
        <div className="mx-auto max-w-[40rem] text-center">
          <h2 data-up className="font-display text-[clamp(1.7rem,3.6vw,2.6rem)] leading-[1.2]">
            Got a question you can&apos;t stop thinking about?
          </h2>
          <p data-up className="mt-4 text-soft">Write it down when you join the waitlist. That&apos;s where a project starts.</p>
          <div data-up className="mt-8 flex flex-wrap justify-center gap-3">
            <ButtonLink href="/waitlist">Join the waitlist</ButtonLink>
            <ButtonLink href="/#program" variant="quiet">See how it works</ButtonLink>
          </div>
        </div>
      </Section>

      <ScrollFx />
    </>
  );
}
