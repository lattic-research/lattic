import type { Metadata } from "next";
import { Suspense } from "react";
import { Container } from "@/components/primitives";
import { HeroLight } from "@/components/hero-light";
import { StudentPage } from "@/components/waitlist/student-page";

export const metadata: Metadata = { title: "Your page", robots: { index: false, follow: false }, referrer: "no-referrer" };

async function FromLink({ params }: Pick<PageProps<"/my/[token]">, "params">) {
  return <StudentPage token={(await params).token} />;
}

export default function MyPage({ params }: PageProps<"/my/[token]">) {
  return (
    <div className="relative min-h-[70vh] py-10 md:py-16">
      <HeroLight intensity={0.7} />
      <Container className="relative">
        <div className="mx-auto max-w-[640px] rounded-[24px] border border-line bg-surface p-5 min-[400px]:p-6 md:p-10">
          <Suspense fallback={<p className="grid min-h-[360px] place-content-center text-mute">Finding your place…</p>}>
            <FromLink params={params} />
          </Suspense>
        </div>
      </Container>
    </div>
  );
}
