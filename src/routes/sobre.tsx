import { createFileRoute, Link } from "@tanstack/react-router";
import logo from "@/assets/logo-robot.webp";

const canonicalUrl = "https://digitaltech.digital/sobre";

export const Route = createFileRoute("/sobre")({
  head: () => ({
    meta: [
      { title: "Sobre o DigitalTech — Tecnologia em um Minuto" },
      {
        name: "description",
        content: "Conheça o propósito do DigitalTech, seu responsável e a proposta editorial do portal de tecnologia.",
      },
      { property: "og:title", content: "Sobre o DigitalTech — Tecnologia em um Minuto" },
      {
        property: "og:description",
        content: "Conheça o portal, seus temas e como o conteúdo é produzido e corrigido.",
      },
      { property: "og:type", content: "website" },
      { property: "og:url", content: canonicalUrl },
      { name: "twitter:card", content: "summary" },
    ],
    links: [{ rel: "canonical", href: canonicalUrl }],
  }),
  component: SobrePage,
});

function SobrePage() {
  return (
    <div className="min-h-screen">
      <header className="border-b border-[var(--glass-border)]">
        <div className="mx-auto flex h-16 max-w-3xl items-center justify-between px-6">
          <Link to="/" className="flex items-center gap-2.5">
            <img src={logo} alt="" width={26} height={26} />
            <span className="font-display text-sm font-bold tracking-[0.18em]">DIGITALTECH</span>
          </Link>
          <Link to="/" className="text-[13px] text-[var(--text-secondary)] hover:text-[var(--text-primary)]">← Início</Link>
        </div>
      </header>
      <main className="mx-auto max-w-2xl px-6 pt-16 pb-24 prose prose-invert">
        <div className="text-[11px] uppercase tracking-[0.22em] text-[var(--text-secondary)]">Sobre o portal</div>
        <h1 className="mt-2 font-display text-3xl font-bold text-[var(--text-primary)] md:text-4xl">
          Sobre o DigitalTech
        </h1>

        <Section title="Responsável e propósito">
          O DigitalTech é um portal independente mantido por Michel Freitas. O projeto tem como
          propósito apresentar tecnologia de forma acessível e objetiva, aproximando leitores de
          conceitos, ferramentas e acontecimentos relevantes do setor.
        </Section>

        <Section title="O que publicamos">
          O portal aborda programação, desenvolvimento de software, inteligência artificial,
          infraestrutura, bancos de dados, cibersegurança e ferramentas digitais. Publica materiais
          explicativos e técnicos, notícias com indicação de fontes e recursos práticos para consulta.
        </Section>

        <Section title="Proposta editorial">
          A proposta é explicar assuntos técnicos com clareza, contexto e referências que permitam
          aprofundamento. Conteúdos informativos não substituem documentação oficial, avaliação
          profissional ou testes em ambiente próprio. Notícias de terceiros devem identificar e
          direcionar o leitor à fonte original.
        </Section>

        <Section title="Correções e transparência">
          O DigitalTech procura corrigir erros identificados e atualizar informações quando necessário.
          Para comunicar imprecisões, sugerir pautas ou esclarecer dúvidas, utilize a página{" "}
          <Link to="/contato" className="text-[color:var(--primary-cyan)]">Contato</Link>.
        </Section>

        <Section title="Contato">
          Para dúvidas, parcerias e solicitações, acesse{" "}
          <Link to="/contato" className="text-[color:var(--primary-cyan)]">Contato</Link>.
          Consulte também a <Link to="/politica-de-privacidade" className="text-[color:var(--primary-cyan)]">Política de Privacidade</Link>
          {" "}e os <Link to="/termos" className="text-[color:var(--primary-cyan)]">Termos de Uso</Link>.
        </Section>
      </main>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-8">
      <h2 className="font-display text-xl font-semibold text-[var(--text-primary)]">{title}</h2>
      <div className="mt-2 text-[14.5px] leading-relaxed text-[var(--text-secondary)]">{children}</div>
    </section>
  );
}
