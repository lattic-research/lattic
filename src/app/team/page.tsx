import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { HeroLight } from "@/components/hero-light";
import { LogoMark } from "@/components/logo";
import { ScrollFx } from "@/components/motion/scroll-fx";
import { Container } from "@/components/primitives";
import { LinkedInIcon } from "@/components/social";
import { TEAM, TEAM_READY, type Person } from "@/lib/content";

export const metadata: Metadata = {
  title: "Team",
  description: "The students building Lattic.",
  alternates: { canonical: "/team" },
};

const initials = (name: string) => name.split(/\s+/).map((w) => w[0]).slice(0, 2).join("").toUpperCase();

export default function TeamPage() {
  if (!TEAM_READY) notFound();
  return (
    <>
      <div className="relative overflow-hidden pt-10 pb-20 md:pt-16 md:pb-28">
        <HeroLight intensity={0.7} />
        <Container className="relative">
          <h1 className="font-display text-[clamp(2.8rem,6.4vw,5.2rem)] leading-none font-normal tracking-[-0.015em]">The team.</h1>
          <p className="mt-6 max-w-[42ch] text-[1.15rem] text-[#cfd0d4]">Lattic is built and run by students.</p>
          <ul data-stagger className="mt-12 grid grid-cols-1 gap-3 min-[340px]:grid-cols-2 sm:gap-5 lg:grid-cols-4">
            {TEAM.map((p) => <Card key={p.name} p={p} />)}
          </ul>
        </Container>
      </div>
      <ScrollFx />
    </>
  );
}

/** Shows initials on the lattice until there's a photo. */
function Card({ p }: { p: Person }) {
  return (
    <li className="rounded-[22px] border border-line bg-surface p-3 sm:p-4">
      <div className="relative grid aspect-[4/5] place-items-center overflow-hidden rounded-[14px] bg-[radial-gradient(circle_at_30%_20%,rgba(255,176,136,.28),rgba(230,211,168,.14)_45%,#1c1f26_80%)]">
        {p.photo ? (
          <Image src={p.photo} alt={p.name} fill sizes="(min-width: 1024px) 280px, (min-width: 340px) 45vw, 90vw" className="object-cover" />
        ) : (
          <>
            <LogoMark className="absolute w-[78%] opacity-20" />
            <span aria-hidden="true" className="font-display relative text-[3rem] leading-none sm:text-[4rem] text-paper">{initials(p.name)}</span>
          </>
        )}
        {p.linkedin && (
          <a href={p.linkedin} target="_blank" rel="noopener noreferrer" aria-label={`${p.name} on LinkedIn`} className="absolute right-2.5 bottom-2.5 grid size-11 place-items-center rounded-full border border-line bg-ink/80 text-soft transition-colors hover:border-apricot hover:text-apricot">
            <LinkedInIcon />
          </a>
        )}
      </div>
      <div className="px-1 pt-4 pb-1">
        <h2 className="font-semibold text-paper">{p.name}</h2>
        <p className="text-[0.92rem] text-apricot">{p.role}</p>
        <p className="mt-2 text-[0.95rem] text-soft">{p.line}</p>
      </div>
    </li>
  );
}
