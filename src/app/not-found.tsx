import { ButtonLink, Container } from "@/components/primitives";

export default function NotFound() {
  return (
    <Container className="grid min-h-[60vh] content-center py-20">
      <h1 className="font-display max-w-[16ch] text-[clamp(2.4rem,5vw,4rem)] leading-[1.05] font-normal">This page isn&apos;t here.</h1>
      <p className="mt-4 mb-8 text-soft">The link may be old or mistyped.</p>
      <div className="flex flex-wrap gap-3">
        <ButtonLink href="/">Go to the home page</ButtonLink>
        <ButtonLink href="/waitlist" variant="quiet">Join the waitlist</ButtonLink>
      </div>
    </Container>
  );
}
