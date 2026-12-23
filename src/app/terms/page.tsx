import type { Metadata } from "next";
import { LegalPage } from "@/components/legal";

export const metadata: Metadata = { title: "Terms", alternates: { canonical: "/terms" }, description: "The simple rules for using Lattic's website and waitlist." };

/* DRAFT: the team, and ideally a trusted adult, must read it before launch. */
export default function TermsPage() {
  return (
    <LegalPage
      title="Terms"
      updated="24 December 2026"
      intro="These are the rules for using this website and joining the waitlist. By joining, you agree to them."
      sections={[
        ["Who we are", <p key="a">Lattic is run by students. It is independent and isn&apos;t part of any university or school.</p>],
        ["The waitlist", <ul key="a"><li>Joining is free and isn&apos;t a commitment. You can leave at any time.</li><li>A place on the waitlist isn&apos;t a seat. Seats are limited and are chosen from applications.</li><li>Waitlist students can apply before the public. Dates may change, and we&apos;ll email you if they do.</li></ul>],
        ["Inviting friends", <ul key="a"><li>When 3 friends join with your link, you get priority access. That means you can apply before the rest of the waitlist.</li><li>It changes when you can apply. It doesn&apos;t get you a seat.</li><li>Only invite people you know. Fake or repeated sign-ups don&apos;t count, and we may remove them.</li></ul>],
        ["If you're under 18", <p key="a">Ask your parent or guardian before you join. They must agree before you can take a seat.</p>],
        ["Cost", <p key="a">The first cohort is completely free.</p>],
        ["Be honest and kind", <p key="a">Give your own, true details. We may remove anyone who misuses the site, pretends to be someone else or treats people badly.</p>],
        ["What we can't promise", <p key="a">We&apos;ll do our best to keep the site running and to run the program as described, but we&apos;re a small student team and things may change. Lattic doesn&apos;t promise a published paper, a finished project or any benefit from a university.</p>],
        ["Questions", <p key="a">Write to <a className="text-apricot underline decoration-apricot/40 underline-offset-4" href="mailto:research.lattic@gmail.com">research.lattic@gmail.com</a>.</p>],
      ]}
    />
  );
}
