"use client";

/**
 * Expandable Card Demo (Aceternity UI), used for the Lattic FAQ.
 * Structure, Motion layout animations and timings are the source's. Changes, and why:
 *  - Cards are Lattic FAQ entries; the photos are animated SVG scenes (FaqArt) in the same boxes and sizes.
 *  - Light-theme colours (white, neutral, green) are mapped to Lattic's dark tokens, because the site has one dark theme
 *    and no `.dark` class, so the source's light styles would show.
 *  - Backdrop sits above the sticky site header (z-[90] instead of z-10) and is darker, so the header is dimmed too.
 *  - CTA links are internal, so no target="_blank", and clicking one closes the card first.
 *  - List cards are keyboard-operable (role="button", Enter/Space), and the close button has a label.
 *  - Wrapped in MotionConfig reducedMotion="user": the source has no reduced-motion handling, the site does.
 */

import React, { useEffect, useId, useRef, useState, useSyncExternalStore } from "react";

import Link from "next/link";
import { createPortal } from "react-dom";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { useOutsideClick } from "@/hooks/use-outside-click";
import { FaqArt, type FaqArtKind } from "@/components/doodles";

const noop = () => () => {};
const MotionLink = motion.create(Link);

export default function ExpandableCardDemo() {
  const [active, setActive] = useState<(typeof cards)[number] | boolean | null>(null);
  const ref = useRef<HTMLDivElement>(null);
  const id = useId();
  // True only in the browser, where <body> exists to portal into.
  const portalReady = useSyncExternalStore(noop, () => true, () => false);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setActive(false);
      }
    }

    if (active && typeof active === "object") {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }

    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
    };
  }, [active]);

  useOutsideClick(ref, () => setActive(null));

  // Keyboard: focus moves into the open card, stays there, and returns to the question when it closes.
  const isOpen = Boolean(active && typeof active === "object");
  useEffect(() => {
    if (!isOpen) return;
    const opener = document.activeElement as HTMLElement | null;
    ref.current?.focus({ preventScroll: true });
    const trap = (e: KeyboardEvent) => {
      if (e.key !== "Tab" || !ref.current) return;
      const stops = [...ref.current.querySelectorAll<HTMLElement>("a, button")];
      e.preventDefault();
      const i = stops.indexOf(document.activeElement as HTMLElement);
      stops[(i + (e.shiftKey ? stops.length - 1 : 1)) % stops.length]?.focus();
    };
    window.addEventListener("keydown", trap);
    return () => {
      window.removeEventListener("keydown", trap);
      opener?.focus({ preventScroll: true });
    };
  }, [isOpen]);

  return (
    <MotionConfig reducedMotion="user">
      {/* The open card is rendered on <body>, so no animated section around the FAQ can trap it under the header. */}
      {portalReady && createPortal(
        <MotionConfig reducedMotion="user">
      <AnimatePresence>
        {active && typeof active === "object" && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 h-full w-full z-[90]"
          />
        )}
      </AnimatePresence>
      <AnimatePresence>
        {active && typeof active === "object" ? (
          <div className="fixed inset-0 z-[100] grid place-items-center p-3 sm:p-6">
            <motion.button
              key={`button-${active.title}-${id}`}
              layout
              initial={{
                opacity: 0,
              }}
              animate={{
                opacity: 1,
              }}
              exit={{
                opacity: 0,
                transition: {
                  duration: 0.05,
                },
              }}
              aria-label="Close"
              className="absolute top-4 right-4 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-paper lg:hidden"
              onClick={() => setActive(null)}
            >
              <CloseIcon />
            </motion.button>
            <motion.div
              layoutId={`card-${active.title}-${id}`}
              ref={ref}
              tabIndex={-1}
              role="dialog"
              aria-modal="true"
              aria-label={active.title}
              className="flex max-h-[calc(100svh-24px)] w-full max-w-[500px] flex-col sm:max-h-[calc(100svh-48px)] outline-none overflow-hidden rounded-3xl border border-line bg-surface"
            >
              <motion.div layoutId={`image-${active.title}-${id}`} className="shrink-0">
                <FaqArt kind={active.art} className="h-40 w-full sm:h-56 md:h-64" />
              </motion.div>

              {/* Everything under the picture scrolls inside the card when it doesn't fit. */}
              <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain [scrollbar-color:#2a2e37_transparent] [scrollbar-width:thin]">
                <div className="flex justify-between items-start gap-4 p-4 sm:p-5">
                  <div className="min-w-0">
                    <motion.h3 layoutId={`title-${active.title}-${id}`} className="font-bold text-paper">
                      {active.title}
                    </motion.h3>
                    <motion.p layoutId={`description-${active.description}-${id}`} className="text-mute">
                      {active.description}
                    </motion.p>
                  </div>

                  <MotionLink
                    layoutId={`button-${active.title}-${id}`}
                    href={active.ctaLink}
                    onClick={() => setActive(null)}
                    className="shrink-0 px-4 py-3 text-sm rounded-full font-bold bg-apricot text-ink"
                  >
                    {active.ctaText}
                  </MotionLink>
                </div>
                <div className="relative px-4 pt-1 pb-6 sm:px-5">
                  <motion.div
                    layout
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="flex flex-col items-start gap-4 text-[0.95rem] leading-relaxed text-soft md:text-base"
                  >
                    {typeof active.content === "function" ? active.content() : active.content}
                  </motion.div>
                </div>
              </div>
            </motion.div>
          </div>
        ) : null}
      </AnimatePresence>
        </MotionConfig>,
        document.body,
      )}
      <div className="max-w-2xl mx-auto w-full gap-4">
        {cards.map((card) => (
          <motion.div
            layoutId={`card-${card.title}-${id}`}
            key={`card-${card.title}-${id}`}
            onClick={() => setActive(card)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                setActive(card);
              }
            }}
            className="p-4 flex flex-col md:flex-row justify-between items-center hover:bg-surface rounded-xl cursor-pointer"
          >
            <div className="flex gap-4 flex-col md:flex-row ">
              <motion.div layoutId={`image-${card.title}-${id}`}>
                <FaqArt kind={card.art} className="h-40 w-40 md:h-14 md:w-14 rounded-lg" />
              </motion.div>
              <div className="">
                <motion.h3
                  layoutId={`title-${card.title}-${id}`}
                  className="font-medium text-paper text-center md:text-left"
                >
                  {card.title}
                </motion.h3>
                <motion.p
                  layoutId={`description-${card.description}-${id}`}
                  className="text-mute text-center md:text-left"
                >
                  {card.description}
                </motion.p>
              </div>
            </div>
            <motion.span
              layoutId={`button-${card.title}-${id}`}
              className="px-4 py-2 text-sm rounded-full font-bold bg-surface-2 hover:bg-apricot hover:text-ink text-paper mt-4 md:mt-0"
            >
              {card.ctaText}
            </motion.span>
          </motion.div>
        ))}
      </div>
    </MotionConfig>
  );
}

export { ExpandableCardDemo };

export const CloseIcon = () => {
  return (
    <motion.svg
      initial={{
        opacity: 0,
      }}
      animate={{
        opacity: 1,
      }}
      exit={{
        opacity: 0,
        transition: {
          duration: 0.05,
        },
      }}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-4 w-4 text-ink"
    >
      <path stroke="none" d="M0 0h24v24H0z" fill="none" />
      <path d="M18 6l-12 12" />
      <path d="M6 6l12 12" />
    </motion.svg>
  );
};

type FaqCard = {
  description: string;
  title: string;
  art: FaqArtKind;
  ctaText: string;
  ctaLink: string;
  content: () => React.ReactNode;
};

const cards: FaqCard[] = [
  {
    description: "Grades 9 to 12.",
    title: "Who is it for?",
    art: "who",
    ctaText: "Join",
    ctaLink: "/waitlist",
    content: () => (
      <p>
        Any student in Grades 9 to 12 with a question they can&apos;t stop thinking about. You don&apos;t need experience,
        contacts or a perfect topic. <br /> <br /> Bring the question. We&apos;ll help you shape it into something you can
        actually test.
      </p>
    ),
  },
  {
    description: "No. A laptop is plenty.",
    title: "Do I need a lab?",
    art: "lab",
    ctaText: "See the weeks",
    ctaLink: "/#program",
    content: () => (
      <p>
        Real research doesn&apos;t have to happen in a test tube. <br /> <br /> Your project will be one of four kinds, all
        doable from your desk: a survey, an analysis of a public dataset, a short literature review, or simple computational
        work.
      </p>
    ),
  },
  {
    description: "One lesson, then pod time.",
    title: "How does a week work?",
    art: "time",
    ctaText: "See the weeks",
    ctaLink: "/#program",
    content: () => (
      <p>
        Each week starts with a short lesson for the whole cohort, then time with your pod on your own project. <br /> <br />
        Every session has something hands-on, like a game, a challenge or a critique, and the week ends with a Paper of the
        Week: a study that sounds silly but is completely real.
      </p>
    ),
  },
  {
    description: "Undergrad and master's students.",
    title: "Who are the mentors?",
    art: "mentors",
    ctaText: "Meet them",
    ctaLink: "/mentors",
    content: () => (
      <p>
        Undergrad and master&apos;s students, matched to your field where possible. You stay with the same pod and mentor for
        all 8 weeks. <br /> <br /> In weeks 1 to 3 they give you written feedback and sign off on your question. In weeks 4
        to 8 they teach the sessions.
      </p>
    ),
  },
  {
    description: "Yes, the first cohort is.",
    title: "Is it free?",
    art: "free",
    ctaText: "Join",
    ctaLink: "/waitlist",
    content: () => (
      <p>
        The first cohort is completely free, because money shouldn&apos;t decide who gets to do research.
      </p>
    ),
  },
  {
    description: "No. It's student-run.",
    title: "Is Lattic part of a university?",
    art: "independent",
    ctaText: "Join",
    ctaLink: "/waitlist",
    content: () => (
      <p>
        Lattic is independent: started by a student, built for students, and not affiliated with any university.
      </p>
    ),
  },
  {
    description: "Yes, if you're under 18.",
    title: "Do my parents need to agree?",
    art: "parents",
    ctaText: "Join",
    ctaLink: "/waitlist",
    content: () => (
      <p>
        Ask them before you join the waitlist. Before you get a seat, we&apos;ll ask a parent or guardian to agree.
        <br /> <br /> Your details are never sold and never shared with advertisers.
      </p>
    ),
  },
];
