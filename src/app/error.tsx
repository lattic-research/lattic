"use client";

import { useEffect } from "react";
import { ButtonLink, Container } from "@/components/primitives";

/** Shown if a page breaks. The header and footer stay, so nobody is stuck. */
export default function ErrorPage({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);
  return (
    <Container className="grid min-h-[60vh] content-center py-20">
      <h1 className="font-display max-w-[16ch] text-[clamp(2.4rem,5vw,4rem)] leading-[1.05] font-normal">Something went wrong on our side.</h1>
      <p className="mt-4 mb-8 max-w-[48ch] text-soft">Try again. If it keeps happening, write to research.lattic@gmail.com and tell us what you were doing.</p>
      <div className="flex flex-wrap gap-3">
        <button type="button" onClick={retry} className="rounded-xl bg-apricot px-[1.35rem] py-4 leading-none font-semibold text-ink transition-colors hover:bg-[#ffc3a3]">Try again</button>
        <ButtonLink href="/" variant="quiet">Go to the home page</ButtonLink>
      </div>
    </Container>
  );
}
