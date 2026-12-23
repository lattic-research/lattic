"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useState, useSyncExternalStore } from "react";
import { Menu, X } from "lucide-react";
import { LogoMark, LogoWordmark } from "./logo";
import { Container } from "./primitives";
import { cn } from "@/lib/utils";
import { finishedStudent, watchStudent } from "./waitlist/client";

const LINKS = [
  { href: "/#program", label: "How it works" },
  { href: "/founder", label: "Founder" },
  { href: "/mentors", label: "Mentors" },
  { href: "/survey", label: "Survey" },
];

function NavLinks({ pathname }: { pathname: string }) {
  return (
    <ul className="flex gap-8 text-[0.95rem] font-medium">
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

  return (
    <header className="sticky top-0 z-30 border-b border-line/60 bg-ink/85 backdrop-blur-md">
      <Container className="flex h-[70px] items-center justify-between gap-3 sm:gap-6">
        <Link href="/" className="flex shrink-0 items-center gap-3" aria-label="Lattic home">
          <span data-nav-mark className="inline-flex">
            <LogoMark className="w-[28px] sm:w-[32px]" />
          </span>
          <span data-nav-wordmark className="inline-flex">
            <LogoWordmark className="w-[84px] sm:w-[96px]" stroke={1.2} />
          </span>
        </Link>

        <nav aria-label="Primary" className="hidden md:block">
          {/* The current page isn't known in advance on private student pages, so the plain links show first. */}
          <Suspense fallback={<NavLinks pathname="" />}>
            <CurrentNavLinks />
          </Suspense>
        </nav>

        <div className="flex items-center gap-2">
          <Link
            href={student ? `/my/${student}` : "/waitlist"}
            prefetch={student ? false : undefined}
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
            type="button"
            className="grid size-10 place-items-center rounded-xl border border-line text-paper md:hidden"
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
        <nav id="mobile-nav" aria-label="Primary" className="border-t border-line md:hidden">
          <Container>
            <ul className="flex flex-col py-3 text-lg">
              {LINKS.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="block py-3 text-soft" onClick={() => setOpen(false)}>
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </Container>
        </nav>
      )}
    </header>
  );
}
