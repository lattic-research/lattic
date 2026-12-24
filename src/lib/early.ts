"use client";

import { useLayoutEffect, type RefObject } from "react";

/**
 * On a slow phone, people can type and press the button before the page's code has arrived. Left alone, the browser
 * would then reload the page, lose their answers and put their name and email in the web address.
 *
 * So a tiny script in layout.tsx (EARLY_SCRIPT in lib/early-script.ts) holds on to what they type in any form marked data-early, and stops the
 * reload. When the form is ready it picks the answers up, and sends them if the button was already pressed.
 */
type Early = { v: Record<string, string | boolean>; sent: boolean; done: boolean; focus?: string };
const early = () => (window as unknown as { latticEarly?: Early }).latticEarly;

/** What was typed before the form was ready, limited to the boxes this form knows. */
export function earlyValues<T extends object>(known: T): Partial<T> {
  const e = early();
  if (!e || e.done) return {};
  e.focus = document.activeElement?.closest("form[data-early]") ? document.activeElement.id : "";
  return Object.fromEntries(Object.entries(e.v).filter(([k, v]) => k in known && typeof v === typeof known[k as keyof T])) as Partial<T>;
}

/** Hands over from the early script to the real form. */
export function useEarlySubmit(form: RefObject<HTMLFormElement | null>, ready: boolean) {
  useLayoutEffect(() => {
    const e = early();
    if (!ready || !e || e.done) return;
    e.done = true;
    // The boxes were just replaced. Put the cursor back at the end, so someone in the middle of typing can carry on.
    const box = e.focus ? form.current?.querySelector<HTMLInputElement>(`#${e.focus}`) : null;
    if (box) {
      box.focus({ preventScroll: true });
      try {
        box.setSelectionRange(box.value.length, box.value.length);
      } catch {} // email boxes and lists don't have a cursor to place
    }
    if (e.sent) form.current?.requestSubmit();
  }, [form, ready]);
}
