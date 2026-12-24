import type { Metadata } from "next";
import Link from "next/link";
import { ContactForm } from "@/components/contact-form";
import { HeroLight } from "@/components/hero-light";
import { Container } from "@/components/primitives";

export const metadata: Metadata = {
  title: "Contact us",
  description: "Questions about Lattic? Send us a message and we'll reply by email.",
  alternates: { canonical: "/contact" },
};

const link = "text-apricot underline decoration-apricot/40 underline-offset-4 hover:decoration-apricot";

export default function ContactPage() {
  return (
    <div className="relative overflow-hidden pt-10 pb-20 md:pt-16 md:pb-28">
      <HeroLight intensity={0.6} />
      <Container className="relative grid items-start gap-10 md:grid-cols-[0.8fr_1.2fr] md:gap-16">
        <div>
          <h1 className="font-display text-[clamp(2.8rem,6vw,4.8rem)] leading-none font-normal tracking-[-0.015em]">Contact us.</h1>
          <p className="mt-6 max-w-[36ch] text-[1.12rem] text-[#cfd0d4]">Got a question about Lattic? Students, parents, mentors and teachers can all write to us here.</p>
          <p className="mt-6 text-soft">Prefer email?<br /><a className={link} href="mailto:research.lattic@gmail.com">research.lattic@gmail.com</a></p>
          <p className="mt-6 max-w-[36ch] text-soft">Your question might already be answered in our <Link className={link} href="/#faq">FAQ</Link>.</p>
        </div>
        <ContactForm />
      </Container>
    </div>
  );
}
