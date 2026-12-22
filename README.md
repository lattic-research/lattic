# Lattic site

Next.js 16 + Tailwind 4 + GSAP. Black theme with apricot (students), lilac (mentors) and mint (progress) accents.

## Run it

```
npm install
npm run dev      # http://localhost:3000
npm run build    # production build
```

## Pages

- `/` home: hero, survey dot lattice, quotes, barriers, 8-week program, brief examples, outputs, mentors, FAQ, waitlist prompt
- `/survey` full survey findings, plus how the survey was run
- `/mentors` mentor details
- `/join` student waitlist and mentor application (`?tab=mentor`, `?email=`, `?grade=` pre-fill)
- `POST /api/join` validates sign-ups (`src/lib/join-schema.ts`) and calls the email step

## Where things live

- All copy and survey numbers: `src/lib/content.ts`
- 21st.dev component: `src/components/ui/stepper.tsx` (Origin UI Stepper)
- FAQ: Aceternity UI Expandable Card, `src/components/expandable-card-demo-standard.tsx` + `src/hooks/use-outside-click.tsx`
- Animated SVG doodles and FAQ artwork: `src/components/doodles.tsx` (keyframes in `globals.css`, `.dd-*`)

## Motion

- Scrolling is native (no smooth-scroll library)
- Logo: redrawn as SVG from "Lattic logo.jpeg" in `src/lib/logo.ts` (52 dot positions + stencil outline paths); components in `src/components/logo.tsx`
- Intro on the home page: `src/components/motion/intro.tsx` (plays once per full load, has a Skip button)
- Scroll effects by data attribute (`data-split`, `data-up`, `data-parallax`, `data-count`, `data-bars`, `data-scrub-words`, `data-magnetic`): `src/components/motion/scroll-fx.tsx`, mounted at the end of each page
- Card deal (adapted from a community component): `src/components/ui/card-deal.tsx`, used by `brief-deal.tsx`
- Everything respects "reduce motion": no intro, no hidden-then-revealed content

## Still to set up

1. **Emails** (`src/lib/email.ts`): both messages are written (one to the person, one to the admin). Until a provider is connected they are only logged. Set `EMAIL_PROVIDER_API_KEY`, `EMAIL_FROM` and `ADMIN_EMAIL`, then put the provider's send call in `deliver()`.
2. **Storage**: sign-ups are not saved anywhere yet. Save the entry in `src/app/api/join/route.ts` before sending emails.
