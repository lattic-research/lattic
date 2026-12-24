"use client";

/**
 * Expandable Card Demo (Aceternity UI), used for the Lattic FAQ.
 * Structure, Motion layout animations and timings are the source's. Changes, and why:
 *  - Cards are Lattic FAQ entries (FAQS in lib/content.ts); the photos are animated SVG scenes (FaqArt) in the same boxes and sizes.
 *  - Light-theme colours (white, neutral, green) are mapped to Lattic's dark tokens, because the site has one dark theme
 *    and no `.dark` class, so the source's light styles would show.
 *  - Backdrop sits above the sticky site header (z-[90] instead of z-10) and is darker, so the header is dimmed too.
 *  - Questions are compact rows with a plus at every size (the source stacks big pictures on phones, which made the
 *    list several screens long). The row only opens the answer; the link lives inside the open card.
 *  - CTA links are internal, so no target="_blank", and clicking one closes the card first.
 *  - List cards are keyboard-operable (role="button", Enter/Space), and the close button has a label.
 *  - Wrapped in MotionConfig reducedMotion="user": the source has no reduced-motion handling, the site does.
 */

import React, { useEffect, useId, useRef, useState, useSyncExternalStore } from "react";

import Link from "next/link";
import { createPortal } from "react-dom";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { useOutsideClick } from "@/hooks/use-outside-click";
import { Plus } from "lucide-react";
import { FaqArt } from "@/components/doodles";
import { FAQS } from "@/lib/content";

const noop = () => () => {};
const MotionLink = motion.create(Link);

export default function ExpandableCardDemo() {
  const [active, setActive] = useState<(typeof FAQS)[number] | boolean | null>(null);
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
              key={`button-${active.q}-${id}`}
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
              layoutId={`card-${active.q}-${id}`}
              ref={ref}
              tabIndex={-1}
              role="dialog"
              aria-modal="true"
              aria-label={active.q}
              className="flex max-h-[calc(100svh-24px)] w-full max-w-[500px] flex-col sm:max-h-[calc(100svh-48px)] outline-none overflow-hidden rounded-3xl border border-line bg-surface"
            >
              <motion.div layoutId={`image-${active.q}-${id}`} className="shrink-0">
                <FaqArt kind={active.art} className="h-40 w-full sm:h-56 md:h-64" />
              </motion.div>

              {/* Everything under the picture scrolls inside the card when it doesn't fit. */}
              <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain [scrollbar-color:#2a2e37_transparent] [scrollbar-width:thin]">
                <div className="flex justify-between items-start gap-4 p-4 sm:p-5">
                  <div className="min-w-0">
                    <motion.h3 layoutId={`title-${active.q}-${id}`} className="font-bold text-paper">
                      {active.q}
                    </motion.h3>
                    <motion.p layoutId={`description-${active.q}-${id}`} className="text-mute">
                      {active.short}
                    </motion.p>
                  </div>

                  <MotionLink
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    href={active.cta.href}
                    onClick={() => setActive(null)}
                    className="shrink-0 px-4 py-3 text-sm rounded-full font-bold bg-apricot text-ink"
                  >
                    {active.cta.label}
                  </MotionLink>
                </div>
                {active.a.length > 0 && <div className="relative px-4 pt-1 pb-6 sm:px-5">
                  <motion.div
                    layout
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="flex flex-col items-start gap-4 text-[0.95rem] leading-relaxed text-soft md:text-base"
                  >
                    {active.a.map((t) => <p key={t}>{t}</p>)}
                  </motion.div>
                </div>}
              </div>
            </motion.div>
          </div>
        ) : null}
      </AnimatePresence>
        </MotionConfig>,
        document.body,
      )}
      <div className="max-w-2xl mx-auto w-full gap-4">
        {FAQS.map((card) => (
          <motion.div
            layoutId={`card-${card.q}-${id}`}
            key={`card-${card.q}-${id}`}
            onClick={() => setActive(card)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                setActive(card);
              }
            }}
            className="group flex cursor-pointer items-center gap-4 rounded-xl px-2 py-3.5 hover:bg-surface sm:px-4"
          >
            <motion.div layoutId={`image-${card.q}-${id}`} className="shrink-0">
              <FaqArt kind={card.art} className="size-14 rounded-lg" />
            </motion.div>
            <div className="min-w-0 flex-1">
              <motion.h3 layoutId={`title-${card.q}-${id}`} className="leading-snug font-medium text-paper [text-wrap:pretty]">
                {card.q}
              </motion.h3>
              <motion.p layoutId={`description-${card.q}-${id}`} className="mt-0.5 leading-snug text-mute">
                {card.short}
              </motion.p>
            </div>
            <span aria-hidden="true" className="grid size-9 shrink-0 place-items-center rounded-full border border-line text-mute transition-colors group-hover:border-apricot group-hover:text-apricot">
              <Plus size={17} />
            </span>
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
