import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import { Fraunces, Onest } from "next/font/google";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { BackButton } from "@/components/back-button";
import { siteUrl } from "@/lib/server/email";
import { EARLY_SCRIPT } from "@/lib/early-script";
import { VISIT_SCRIPT } from "@/lib/visits";
import "./globals.css";

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  axes: ["SOFT", "opsz"],
});

const onest = Onest({
  variable: "--font-onest",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  openGraph: { siteName: "Lattic", type: "website" },
  twitter: { card: "summary_large_image" },
  title: {
    default: "Lattic | Real research, with a mentor",
    template: "%s | Lattic",
  },
  description:
    "A student-run, 8-week research cohort for Grades 9 to 12. Pick a real question, collect real data and present it at Demo Day. No lab needed, and the first cohort is free.",
};

export const viewport: Viewport = { themeColor: "#0c0d10", colorScheme: "dark" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" suppressHydrationWarning className={`${fraunces.variable} ${onest.variable} antialiased`}>
      <body className="flex min-h-screen flex-col font-sans text-[1.0625rem] leading-[1.65]">
        <a
          href="#main"
          className="sr-only z-50 rounded-lg bg-apricot px-4 py-2 text-ink focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
        >
          Skip to content
        </a>
        <script dangerouslySetInnerHTML={{ __html: VISIT_SCRIPT }} />
        <script dangerouslySetInnerHTML={{ __html: EARLY_SCRIPT }} />
        {/* Skip the opening animation if they've seen it this visit, came for a particular section, or started on another page. Runs before anything shows. */}
        <script dangerouslySetInnerHTML={{ __html: `try{if(sessionStorage.getItem("lattic-intro")||location.hash||location.pathname!=="/")document.documentElement.dataset.introSeen="1"}catch(e){}` }} />
        <noscript>
          <style>{"[data-intro]{display:none!important}"}</style>
        </noscript>
        <SiteHeader />
        <Suspense>
          <BackButton />
        </Suspense>
        <main id="main" className="flex-1">
          {children}
        </main>
        <SiteFooter />
      </body>
    </html>
  );
}
