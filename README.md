# Lattic site

Next.js 16 + Tailwind 4 + GSAP. Dark theme with one warm peach accent, plus quiet sand (mentors) and sage (progress). No purple, no neon.

## Run it

```
npm install
npm run dev      # http://localhost:3000
npm run build    # production build
```

## Pages

- `/` home: hero, student quotes and numbers, 8-week program, what you finish with, founder, mentors, FAQ, waitlist prompt
- `/survey` full survey findings, plus how the survey was run
- `/mentors` mentor details and application form
- `/waitlist` student waitlist: two short steps, no login (`src/components/waitlist/`)
- `/r/CODE` a student's invite link. Opens the waitlist with their code filled in
- `/my/TOKEN` a student's own page: friend count, invite link, remove me. The link is the key, so treat it as a secret
- `/contact` contact form. Messages are saved, emailed to research.lattic@gmail.com (Reply answers the sender) and listed under Messages on `/admin`
- `/team` the team: names, roles and photos are in `TEAM` in `src/lib/content.ts`
- `/join` old address: `?tab=mentor` goes to `/mentors#apply`, anything else to `/waitlist`
- Team share links (`/naman`, `/lattic` and so on): `src/lib/team-links.ts`
- Visit counter: one count per visit, totals only (`src/lib/visits.ts`, `/api/visit`, table `lattic.visits`), shown on the admin overview
- Admin sections are in `MENU` in `src/components/admin.tsx`; their lists are in `TABLES` in `src/lib/server/admin.ts`
- `/admin` everything in the database. Opens only with a code sent to research.lattic@gmail.com
- `/privacy`, `/terms` drafts: the team must read them before launch

## Where things live

- All copy and survey numbers: `src/lib/content.ts`
- FAQ: Aceternity UI Expandable Card, `src/components/expandable-card-demo-standard.tsx` + `src/hooks/use-outside-click.tsx`
- Animated SVG doodles and FAQ artwork: `src/components/doodles.tsx` (keyframes in `globals.css`, `.dd-*`)

## Motion

- Scrolling is native (no smooth-scroll library)
- Logo: redrawn as SVG from "Lattic logo.jpeg" in `src/lib/logo.ts` (52 dot positions + stencil outline paths); components in `src/components/logo.tsx`
- Intro on the home page: `src/components/motion/intro.tsx` (plays once per full load, has a Skip button)
- Scroll effects by data attribute (`data-split`, `data-up`, `data-parallax`, `data-count`, `data-bars`, `data-scrub-words`, `data-magnetic`): `src/components/motion/scroll-fx.tsx`, mounted at the end of each page
- Everything respects "reduce motion": no intro, no hidden-then-revealed content

## Database

Two Postgres (Neon) databases, so student and mentor details stay apart. Students: the one in `DATABASE_URL` (`db/schema.sql`). Mentors: `lattic_mentors` on the same server (`db/mentors.sql`), created by the first build. Both use a private schema called `lattic`. Every Vercel build creates anything missing first (`vercel-build` in `package.json`). It never deletes data, but it does move any old mentor applications out of the student database. On your own computer: put `DATABASE_URL` in `.env.local`, then run `node --env-file=.env.local scripts/migrate.mjs`.

## Settings (Vercel → Settings → Environment Variables)

| Name | What it does |
| --- | --- |
| `DATABASE_URL` | Added by Neon |
| `MENTOR_DATABASE_URL` | Optional. Only if the mentor database should live on another server |
| `RESEND_API_KEY` | Turns emails on. Without it, sign-ups save, no emails go out and admin sign-in is off |
| `EMAIL_FROM` | Sender, such as `Lattic <support@yourdomain>` |
| `RESEND_WEBHOOK_SECRET` | Lets bounced addresses stop counting, and passes mail sent to any lattic.in address on to research.lattic@gmail.com. Webhook address: `/api/webhooks/resend`, with the `email.received` event switched on |
| `NEXT_PUBLIC_WHATSAPP_URL` | Optional. Shows a WhatsApp link to students on the waitlist |
| `NEXT_PUBLIC_SITE_URL` | Your real address, used in email links |

Never put real values, or any student's details, in this repo.

## Rules worth knowing

- Survey numbers are percentages only, worded "students we surveyed". Never publish how many students answered
- Not decided yet, so never state them: pod size, seat count, student hours, exact start date, certificate rules
- Naman's paper shows only when its title, venue and link are filled in (`PAPER` in `src/app/founder/page.tsx`)
- Social links show only when they have an address (`LINKS` in `src/components/social.tsx`)

- Everyone on the waitlist has early access. 3 friends give priority access (`FRIENDS_FOR_PRIORITY` in `src/lib/waitlist.ts`)
- A friend counts from step 1, once per inbox. Removed students and bounced addresses don't count
