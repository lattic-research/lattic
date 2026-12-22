import { ButtonLink, Container } from "./primitives";
import { Orbit } from "./doodles";

/** Closing call to action on the home page. */
export function WaitlistCta() {
  return (
    <section className="border-t border-line py-[72px] md:py-[104px]" aria-labelledby="cta-title">
      <Container>
        <div className="relative overflow-hidden rounded-[24px] border border-line bg-surface p-7 md:p-14">
          <div aria-hidden="true" className="pointer-events-none absolute -top-1/2 -right-1/4 h-[200%] w-[70%] bg-[radial-gradient(closest-side,rgba(255,176,136,.12),rgba(185,168,255,.07)_55%,transparent_75%)]" />
          <Orbit className="pointer-events-none absolute -top-16 -right-16 hidden w-[260px] opacity-70 md:block" />
          <div className="relative">
            <p className="text-mint">Starting April 2027, completely free</p>
            <h2 id="cta-title" className="font-display mt-3 max-w-[18ch] text-[clamp(2rem,4vw,3.25rem)] leading-[1.06] font-medium">Got a question you can&apos;t stop thinking about?</h2>
            <p className="mt-4 mb-8 max-w-[46ch] text-soft">Seats are limited. Join the waitlist now, and you&apos;ll be able to apply before the public in January.</p>
            <ButtonLink href="/waitlist">Join the waitlist</ButtonLink>
          </div>
        </div>
      </Container>
    </section>
  );
}
