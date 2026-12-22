import { Container } from "./primitives";

export function LegalPage({ title, updated, intro, sections }: { title: string; updated: string; intro: string; sections: [string, React.ReactNode][] }) {
  return (
    <Container className="py-14 md:py-20">
      <article className="mx-auto max-w-[720px]">
        <h1 className="font-display text-[clamp(2.4rem,5vw,3.6rem)] leading-[1.05] font-normal">{title}</h1>
        <p className="mt-4 text-mute">Last updated {updated}</p>
        <p className="mt-6 text-[1.12rem] text-soft">{intro}</p>
        {sections.map(([h, body]) => (
          <section key={h} className="mt-10">
            <h2 className="font-display text-[1.6rem] leading-tight font-medium">{h}</h2>
            <div className="mt-3 grid gap-3 text-soft [&_li]:ml-5 [&_li]:list-disc [&_ul]:grid [&_ul]:gap-1.5">{body}</div>
          </section>
        ))}
      </article>
    </Container>
  );
}
