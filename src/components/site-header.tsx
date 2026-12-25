"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Menu, X } from "lucide-react";
import { LogoMark, LogoWordmark } from "./logo";
import { Container } from "./primitives";
import { TEAM_READY } from "@/lib/content";
import { cn } from "@/lib/utils";
import { finishedStudent, watchStudent } from "./waitlist/client";

const LINKS = [
  { href: "/#program", label: "How it works" },
  { href: "/founder", label: "Founder" },
  { href: "/mentors", label: "Mentors" },
  { href: "/survey", label: "Survey" },
  ...(TEAM_READY ? [{ href: "/team", label: "Team" }] : []),
  { href: "/contact", label: "Contact" },
];

function NavLinks({ pathname }: { pathname: string }) {
  return (
    <ul className="flex gap-5 text-[0.95rem] font-medium xl:gap-8">
      {LINKS.map((l) => (
        <li key={l.href}>
          <Link
            href={l.href}
            aria-current={pathname === l.href ? "page" : undefined}
            className={cn("text-mute transition-colors hover:text-paper", pathname === l.href && "text-paper")}
          >
            {l.label}
          </Link>
        </li>
      ))}
    </ul>
  );
}

function CurrentNavLinks() {
  return <NavLinks pathname={usePathname()} />;
}

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const student = useSyncExternalStore(watchStudent, finishedStudent, () => "");

  // Phone menu: Escape closes it and hands focus back, and so does tapping anywhere else.
  const header = useRef<HTMLElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!open) return;
    const key = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      toggle.current?.focus();
    };
    const away = (e: PointerEvent) => !header.current?.contains(e.target as Node) && setOpen(false);
    window.addEventListener("keydown", key);
    window.addEventListener("pointerdown", away);
    return () => {
      window.removeEventListener("keydown", key);
      window.removeEventListener("pointerdown", away);
    };
  }, [open]);

  return (
    <header ref={header} className="sticky top-0 z-30 border-b border-line/60 bg-ink/85 backdrop-blur-md">
      <Container className="flex h-[70px] items-center justify-between gap-3 sm:gap-6">
        <Link href="/" className="flex shrink-0 items-center gap-3" aria-label="Lattic home" onClick={() => setOpen(false)}>
          <span data-nav-mark className="inline-flex">
            <LogoMark className="w-[28px] sm:w-[32px]" />
          </span>
          <span data-nav-wordmark className="inline-flex">
            <LogoWordmark className="w-[84px] sm:w-[96px]" stroke={1.2} />
          </span>
        </Link>

        <nav aria-label="Primary" className="hidden lg:block">
          {/* The current page isn't known in advance on private student pages, so the plain links show first. */}
          <Suspense fallback={<NavLinks pathname="" />}>
            <CurrentNavLinks />
          </Suspense>
        </nav>

        <div className="flex items-center gap-2">
          <Link
            href="/mentors#apply"
            onClick={() => setOpen(false)}
            className="hidden rounded-xl border border-line px-4 py-2.5 text-[0.92rem] font-semibold whitespace-nowrap text-paper transition-colors hover:border-apricot hover:text-apricot md:block"
          >
            Become a mentor
          </Link>
          <Link
            href={student ? `/my/${student}` : "/waitlist"}
            prefetch={student ? false : undefined}
            onClick={() => setOpen(false)}
            className="rounded-xl bg-apricot px-4 py-2.5 text-[0.92rem] font-semibold whitespace-nowrap text-ink transition-colors hover:bg-[#ffc3a3]"
          >
            {student ? (
              "My page"
            ) : (
              <>
                <span className="sm:hidden">Join</span>
                <span className="hidden sm:inline">Join the waitlist</span>
              </>
            )}
          </Link>
          <button
            ref={toggle}
            type="button"
            className="grid size-11 place-items-center rounded-xl border border-line text-paper lg:hidden"
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </Container>

      {open && (
        <nav id="mobile-nav" aria-label="Primary" className="border-t border-line lg:hidden">
          <Container>
            <ul className="flex flex-col py-3 text-lg">
              {LINKS.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="block py-3 text-soft" onClick={() => setOpen(false)}>
                    {l.label}
                  </Link>
                </li>
              ))}
              <li className="py-3 md:hidden">
                <Link href="/mentors#apply" onClick={() => setOpen(false)} className="block rounded-xl border border-line px-4 py-3 text-center text-base font-semibold text-paper hover:border-apricot hover:text-apricot">
                  Become a mentor
                </Link>
              </li>
            </ul>
          </Container>
        </nav>
      )}
    </header>
  );
}
