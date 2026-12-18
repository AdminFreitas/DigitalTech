import { createFileRoute, Link } from "@tanstack/react-router";
import logo from "@/assets/logo-robot.webp";

const canonicalUrl = "https://digitaltech.digital/termos";

export const Route = createFileRoute("/termos")({
  head: () => ({
    meta: [
      { title: "Termos de Uso — DigitalTech" },
      {
        name: "description",
        content: "Conheça as condições de acesso, utilização, direitos autorais e responsabilidades no portal DigitalTech.",
      },
      { property: "og:title", content: "Termos de Uso — DigitalTech" },
      { property: "og:description", content: "Condições de uso e responsabilidades dos visitantes do DigitalTech." },
      { property: "og:type", content: "website" },
      { property: "og:url", content: canonicalUrl },
      { name: "twitter:card", content: "summary" },
    ],
    links: [{ rel: "canonical", href: canonicalUrl }],
  }),
  component: TermosPage,
});

function TermosPage() {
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
        <div className="text-[11px] uppercase tracking-[0.22em] text-[var(--text-secondary)]">Termos legais</div>
        <h1 className="mt-2 font-display text-3xl font-bold text-[var(--text-primary)] md:text-4xl">Termos de Uso</h1>
        <p className="mt-3 text-[14px] text-[var(--text-secondary)]">Última atualização: 18 de dezembro de 2026</p>

        <Section title="1. Aceitação e acesso">
          Ao acessar ou utilizar o DigitalTech, você declara que leu estes Termos. Se não concordar,
          interrompa a navegação. O portal pode atualizar, suspender ou descontinuar páginas e recursos
          para manutenção, segurança ou evolução do serviço.
        </Section>

        <Section title="2. Conteúdo e propriedade intelectual">
          Os textos, identidade visual, elementos gráficos e demais materiais próprios do DigitalTech
          são protegidos pela legislação aplicável. É permitido compartilhar links e citar pequenos
          trechos com atribuição clara e link para a página original. A reprodução integral, redistribuição
          comercial ou modificação de material protegido depende de autorização do titular, salvo
          hipóteses legais. Marcas, imagens e materiais de terceiros permanecem pertencentes aos
          respectivos titulares.
        </Section>

        <Section title="3. Uso adequado">
          Você concorda em não utilizar o portal para atividades ilícitas, tentativas de acesso não
          autorizado, envio de código malicioso, abuso de formulários, interferência na disponibilidade
          ou violação de direitos de terceiros. O acesso poderá ser limitado quando necessário para
          proteger o site, seus usuários ou terceiros.
        </Section>

        <Section title="4. Ferramentas e informações">
          As ferramentas disponibilizadas na seção{" "}
          <Link to="/ferramentas" className="text-[color:var(--primary-cyan)]">Ferramentas</Link>
          {" "}e os conteúdos técnicos são oferecidos para fins informativos e de apoio. Resultados
          devem ser conferidos antes de uso em produção ou tomada de decisão. Salvo indicação expressa,
          não há garantia de disponibilidade ininterrupta, ausência de erros ou adequação a uma finalidade
          específica. Não envie dados confidenciais ou sensíveis a ferramentas sem antes avaliar seu
          funcionamento e tratamento de dados.
        </Section>

        <Section title="5. Links e serviços de terceiros">
          O portal pode conter links para sites e serviços externos. Esses ambientes possuem regras,
          políticas e controles próprios; o DigitalTech não controla seu conteúdo, disponibilidade ou
          práticas de privacidade.
        </Section>

        <Section title="6. Publicidade e conteúdo patrocinado">
          O portal poderá exibir publicidade ou conteúdo patrocinado quando esses recursos forem
          efetivamente habilitados. A publicidade deverá ser identificável e não representa garantia,
          endosso ou recomendação independente do DigitalTech. O usuário não deve clicar em anúncios
          para apoiar o portal nem interagir com publicidade de forma artificial.
        </Section>

        <Section title="7. Responsabilidades">
          O DigitalTech busca manter informações úteis e atualizadas, mas conteúdos técnicos podem
          tornar-se desatualizados. O usuário é responsável por avaliar os riscos e validar informações
          antes de aplicá-las em ambientes próprios. Na extensão permitida pela legislação, o portal
          não se responsabiliza por danos decorrentes de uso inadequado de ferramentas, indisponibilidade
          de terceiros ou decisões tomadas exclusivamente com base em conteúdo informativo.
        </Section>

        <Section title="8. Privacidade">
          O tratamento de dados pessoais é descrito na{" "}
          <Link to="/politica-de-privacidade" className="text-[color:var(--primary-cyan)]">Política de Privacidade</Link>,
          que integra estes Termos para assuntos relacionados a dados pessoais e preferências de cookies.
        </Section>

        <Section title="9. Alterações e legislação">
          Estes Termos podem ser atualizados. A versão vigente será publicada nesta página. Aplicam-se
          as leis da República Federativa do Brasil, respeitadas as normas obrigatórias de proteção ao
          consumidor e demais direitos aplicáveis.
        </Section>

        <Section title="10. Contato">
          Para dúvidas, solicitações ou comunicações sobre estes Termos, utilize a página{" "}
          <Link to="/contato" className="text-[color:var(--primary-cyan)]">Contato</Link>.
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
