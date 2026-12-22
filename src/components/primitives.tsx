import Link from "next/link";
import { cn } from "@/lib/utils";

export function Container({ className, children }: { className?: string; children: React.ReactNode }) {
  return <div className={cn("mx-auto w-full max-w-[1200px] px-4 min-[360px]:px-6 sm:px-7", className)}>{children}</div>;
}

export function Section({ id, className, children }: { id?: string; className?: string; children: React.ReactNode }) {
  return (
    <section id={id} className={cn("scroll-mt-20 border-t border-line py-[72px] md:py-[104px]", className)}>
      <Container>{children}</Container>
    </section>
  );
}

export function H2({ className, children }: { className?: string; children: React.ReactNode }) {
  return (
    <h2 data-split className={cn("font-display max-w-[18ch] text-[clamp(2rem,4vw,3.25rem)] leading-[1.06] font-medium tracking-[-0.015em]", className)}>
      {children}
    </h2>
  );
}

export function Lede({ className, children }: { className?: string; children: React.ReactNode }) {
  return <p data-up className={cn("mt-4 max-w-[60ch] text-[1.1rem] leading-relaxed text-mute", className)}>{children}</p>;
}

const buttonStyles = {
  primary: "bg-apricot text-ink hover:bg-[#ffc3a3]",
  quiet: "border border-line text-paper hover:border-mute",
};

export function ButtonLink({
  href,
  variant = "primary",
  className,
  children,
}: {
  href: string;
  variant?: keyof typeof buttonStyles;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      data-magnetic
      className={cn(
        "inline-flex items-center justify-center rounded-xl px-[1.35rem] py-4 text-base leading-none font-semibold transition-colors",
        buttonStyles[variant],
        className,
      )}
    >
      {children}
    </Link>
  );
}

export const toneColor = {
  apricot: "var(--color-apricot)",
  apricotLight: "var(--color-apricot-light)",
  apricotDim: "rgba(255,176,136,.28)",
  lilac: "var(--color-lilac)",
  mint: "var(--color-mint)",
  muted: "#4a4f5b",
  faint: "#2a2e37",
} as const;

export function Dot({ tone, className }: { tone: keyof typeof toneColor; className?: string }) {
  return (
    <i
      aria-hidden="true"
      className={cn("inline-block size-2.5 shrink-0 rounded-full", className)}
      style={{ background: toneColor[tone], boxShadow: tone === "faint" ? "inset 0 0 0 1px #4a4f5b" : undefined }}
    />
  );
}
