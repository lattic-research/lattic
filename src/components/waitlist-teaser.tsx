import { Container } from "./primitives";
import { Orbit } from "./doodles";

/** Short email + grade form that continues to /join with both fields filled in (GET, no JS needed). */
export function WaitlistTeaser() {
  return (
    <section className="border-t border-line py-[72px] md:py-[104px]" aria-labelledby="teaser-title">
      <Container>
        <div className="relative overflow-hidden rounded-[24px] border border-line bg-surface p-7 md:p-14">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-1/2 -right-1/4 h-[200%] w-[70%] bg-[radial-gradient(closest-side,rgba(255,176,136,.12),rgba(185,168,255,.07)_55%,transparent_75%)]"
          />
          <Orbit className="pointer-events-none absolute -top-16 -right-16 hidden w-[260px] opacity-70 md:block" />
          <div className="relative grid gap-10 md:grid-cols-[1fr_1fr] md:items-end">
            <div>
              <p className="text-mint">Starting April 2027</p>
              <h2 id="teaser-title" className="font-display mt-3 max-w-[16ch] text-[clamp(2rem,4vw,3.25rem)] leading-[1.06] font-medium">
                Save yourself a spot.
              </h2>
              <p className="mt-4 max-w-[44ch] text-mute">Applications open in January. Join the waitlist and we&apos;ll tell you first.</p>
            </div>
            <form action="/join" method="get" className="grid gap-3 sm:grid-cols-[1fr_auto]">
              <label className="sr-only" htmlFor="teaser-email">Email address</label>
              <input
                id="teaser-email"
                name="email"
                type="email"
                required
                autoComplete="email"
                placeholder="Your email address"
                className="rounded-[10px] border border-line bg-ink px-4 py-3.5 text-paper placeholder:text-mute focus:border-apricot focus:shadow-[0_0_0_3px_rgba(255,176,136,.18)] focus:outline-none sm:col-span-2"
              />
              <label className="sr-only" htmlFor="teaser-grade">Grade</label>
              <select
                id="teaser-grade"
                name="grade"
                defaultValue="10"
                className="rounded-[10px] border border-line bg-ink px-4 py-3.5 text-paper focus:border-apricot focus:outline-none"
              >
                <option value="9">Grade 9</option>
                <option value="10">Grade 10</option>
                <option value="11">Grade 11</option>
                <option value="12">Grade 12</option>
              </select>
              <button type="submit" className="rounded-xl bg-apricot px-6 py-3.5 font-semibold text-ink transition-colors hover:bg-[#ffc3a3]">
                Continue to waitlist
              </button>
            </form>
          </div>
        </div>
      </Container>
    </section>
  );
}
