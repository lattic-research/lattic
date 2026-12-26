import Link from "next/link";
import { LogoMark, LogoWordmark } from "./logo";
import { Container } from "./primitives";
import { TEAM_READY } from "@/lib/content";
import { SocialLinks } from "./social";

export function SiteFooter() {
  return (
    <footer className="border-t border-line py-12 text-[0.92rem] text-mute">
      <Container className="grid gap-10 md:grid-cols-[1.3fr_1.3fr_1fr]">
        <div>
          <p className="flex items-center gap-3">
            <span className="sr-only">Lattic</span>
            <LogoMark className="w-[32px]" />
            <LogoWordmark className="w-[96px]" stroke={1.2} />
          </p>
          <p className="mt-4 max-w-[40ch] leading-relaxed">
            A student-run research community for Grades 8 to 12. Eight weeks, small pods and mentors.
          </p>
          <p className="mt-3">
            Built with the support of{" "}
            <a className="text-soft underline decoration-line underline-offset-4 hover:text-paper" href="https://www.learners-club.org/" target="_blank" rel="noopener">Learners&apos; Club</a>
          </p>
        </div>
        <nav aria-label="Footer">
          <ul className="grid grid-cols-2 gap-x-6 [&_a]:inline-block [&_a]:py-1.5">
            <li><Link className="hover:text-paper" href="/#program">How it works</Link></li>
            <li><Link className="hover:text-paper" href="/founder">Meet the founder</Link></li>
            <li><Link className="hover:text-paper" href="/survey">Survey findings</Link></li>
            {TEAM_READY && <li><Link className="hover:text-paper" href="/team">Our team</Link></li>}
            <li><Link className="hover:text-paper" href="/mentors">For mentors</Link></li>
            <li><Link className="hover:text-paper" href="/contact">Contact us</Link></li>
            <li><Link className="hover:text-paper" href="/privacy">Privacy Policy</Link></li>
            <li><Link className="hover:text-paper" href="/terms">Terms</Link></li>
            <li><Link className="hover:text-paper" href="/waitlist">Join the waitlist</Link></li>
          </ul>
        </nav>
        <div className="leading-relaxed">
          Lattic is student-run and not affiliated with any university.
          <br />
          First cohort: April 2027.
          <br />
          <a className="text-soft underline decoration-line underline-offset-4 hover:text-paper" href="mailto:research.lattic@gmail.com">
            research.lattic@gmail.com
          </a>
          <SocialLinks className="mt-5" />
        </div>
      </Container>
    </footer>
  );
}
