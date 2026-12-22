"use client";

import { useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { Container } from "./primitives";

/**
 * A "Back" link at the top left of every inner page, above the page heading (in the page flow, so it never sits on
 * top of the logo or menu). It goes to the previous page in the browser history; if this is the first page you
 * opened on the site (a shared link, a new tab), it takes you to the home page instead of leaving the site.
 */
export function BackButton() {
  const pathname = usePathname();
  const router = useRouter();
  const landing = useRef(pathname);
  const moved = useRef(false);

  // Once you've moved to another page on this site, there's somewhere on the site to go back to.
  useEffect(() => {
    if (pathname !== landing.current) moved.current = true;
  }, [pathname]);

  if (pathname === "/") return null;

  const goBack = () => {
    const cameFromSite = document.referrer.startsWith(window.location.origin);
    if (window.history.length > 1 && (moved.current || cameFromSite)) router.back();
    else router.push("/");
  };

  return (
    <Container className="relative z-10 pt-5 md:pt-7">
      <button
        type="button"
        onClick={goBack}
        className="-ml-1 inline-flex items-center gap-2 rounded-full border border-line bg-surface py-2 pr-4 pl-3 text-[0.95rem] font-medium text-paper transition-colors hover:border-mute hover:bg-surface-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-apricot"
      >
        <ArrowLeft size={18} strokeWidth={2} aria-hidden="true" />
        Back
      </button>
    </Container>
  );
}
