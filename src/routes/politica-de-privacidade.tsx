import { createFileRoute, Link } from "@tanstack/react-router";
import logo from "@/assets/logo-robot.webp";

export const Route = createFileRoute("/politica-de-privacidade")({
  head: () => ({
    meta: [
      { title: "Política de Privacidade — DIGITALTECH" },
      {
        name: "description",
        content: "Como o DIGITALTECH coleta, usa e protege seus dados conforme a LGPD.",
      },
      { property: "og:title", content: "Política de Privacidade — DIGITALTECH" },
      {
        property: "og:description",
        content: "Política de privacidade do DIGITALTECH, em conformidade com a LGPD.",
      },
      { property: "og:url", content: "/politica-de-privacidade" },
    ],
    links: [{ rel: "canonical", href: "/politica-de-privacidade" }],
  }),
  component: PrivacyPage,
});

function PrivacyPage() {
  return (
    <div className="min-h-screen">
      <header className="border-b border-[var(--glass-border)]">
        <div className="mx-auto flex h-16 max-w-3xl items-center justify-between px-6">
          <Link to="/" className="flex items-center gap-2.5">
            <img src={logo} alt="" width={26} height={26} />
            <span className="font-display text-sm font-bold tracking-[0.18em]">DIGITALTECH</span>
          </Link>
          <Link
            to="/"
            className="text-[13px] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
          >
            ← Início
          </Link>
        </div>
      </header>
      <main className="mx-auto max-w-2xl px-6 pt-16 pb-24 prose prose-invert">
        <div className="text-[11px] uppercase tracking-[0.22em] text-[var(--text-secondary)]">
          Compliance · LGPD
        </div>
        <h1 className="mt-2 font-display text-3xl font-bold md:text-4xl text-[var(--text-primary)]">
          Política de Privacidade
        </h1>
        <p className="mt-3 text-[14px] text-[var(--text-secondary)]">
          Última atualização: 22 de outubro de 2026
        </p>

        <Section title="1. Quem somos">
          O DIGITALTECH é um portal independente de conteúdo sobre tecnologia, mantido por Michel
          Freitas (encarregado/DPO). Contato: pela página{" "}
          <Link to="/contato" className="text-[color:var(--primary-cyan)]">
            /contato
          </Link>
          .
        </Section>

        <Section title="2. Quais dados coletamos">
          <ul className="list-disc pl-5">
            <li>
              Dados enviados voluntariamente pelo formulário de contato e orçamento (nome, e-mail, telefone/WhatsApp, serviço de interesse e mensagem).
            </li>
            <li>
              Dados técnicos básicos de navegação (endereço IP, user-agent, páginas visitadas)
              através de logs do servidor.
            </li>
            <li>Caso opte por se inscrever na newsletter, seu e-mail.</li>
          </ul>
        </Section>

        <Section title="3. Para que usamos">
          Responder solicitações, avaliar projetos, organizar oportunidades comerciais no CRM, melhorar o conteúdo, prevenir abuso e enviar a newsletter quando solicitada. Nunca vendemos dados.
        </Section>

        <Section title="4. Com quem compartilhamos">
          Apenas com provedores necessários à operação: hospedagem da aplicação, banco de dados Neon para armazenamento dos contatos e CRM, e serviços do Google (Google Analytics, Google Tag Manager e Google Ads), ativados somente após o consentimento do visitante. O formulário de contato não utiliza mais o Formspree.
        </Section>

        <Section title="5. Seus direitos (LGPD)">
          Você pode solicitar acesso, correção, anonimização, portabilidade ou exclusão dos seus
          dados, além de revogar consentimentos. Faça o pedido por{" "}
          <Link to="/contato" className="text-[color:var(--primary-cyan)]">
            /contato
          </Link>
          .
        </Section>

        <Section title="6. Cookies">
          O site usa cookies do Google Analytics 4 para medição de audiência, do Google Tag Manager
          para gerenciamento de tags e do Google Ads para mensuração de conversões e remarketing.
          Esses serviços só são ativados depois que você clica em “Aceitar” no aviso de cookies. Ao
          clicar em “Recusar”, esses cookies permanecem desativados. Você pode alterar sua escolha a
          qualquer momento em “Preferências de cookies”, no rodapé, ou bloquear cookies nas
          configurações do seu navegador.
        </Section>

        <Section title="7. Retenção">
          Solicitações comerciais e mensagens são armazenadas no banco de dados do DigitalTech pelo tempo necessário ao atendimento e à manutenção do histórico, observados os prazos legais e os pedidos de exclusão aplicáveis. Logs por até 6 meses.
        </Section>
      </main>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-8">
      <h2 className="font-display text-xl font-semibold text-[var(--text-primary)]">{title}</h2>
      <div className="mt-2 text-[14.5px] leading-relaxed text-[var(--text-secondary)]">
        {children}
      </div>
    </section>
  );
}
