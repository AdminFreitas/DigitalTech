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
      { property: "og:url", content: "https://digitaltech.digital/politica-de-privacidade" },
    ],
    links: [{ rel: "canonical", href: "https://digitaltech.digital/politica-de-privacidade" }],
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
          Última atualização: 18 de dezembro de 2026
        </p>

        <Section title="1. Quem somos">
          O DIGITALTECH é um portal independente de conteúdo sobre tecnologia, mantido por Michel
          Freitas. Para dúvidas, solicitações sobre dados pessoais ou exercício de direitos, utilize a página{" "}
          <Link to="/contato" className="text-[color:var(--primary-cyan)]">
            Contato
          </Link>
          .
        </Section>

        <Section title="2. Quais dados coletamos">
          <ul className="list-disc pl-5">
            <li>
              Dados enviados no formulário de contato e orçamento: nome, e-mail, telefone,
              serviço de interesse e mensagem. O site registra esses dados no CRM armazenado no
              Neon PostgreSQL.
            </li>
            <li>
              Na inscrição da newsletter: nome informado, e-mail ou telefone/WhatsApp, canal
              escolhido e autorização para receber comunicações.
            </li>
            <li>
              Dados técnicos de requisição, como endereço IP, navegador, horário e páginas
              solicitadas, que podem constar nos registros da infraestrutura de hospedagem.
            </li>
            <li>
              Preferências de privacidade, armazenadas localmente no navegador sob a chave
              técnica dt-consent.
            </li>
          </ul>
        </Section>

        <Section title="3. Para que usamos">
          Responder solicitações, avaliar projetos, organizar contatos no CRM, administrar inscrições autorizadas, proteger o portal contra abuso e, quando habilitada e autorizada, medir o uso do site e administrar publicidade. O DigitalTech não vende dados pessoais.
        </Section>

        <Section title="4. Com quem compartilhamos">
          O site é hospedado na Vercel e utiliza Neon PostgreSQL para armazenar registros de contato, CRM e inscrições. O código carrega o Google Tag Manager com o identificador GTM-PZC3627S em produção. A configuração interna do contêiner não é integralmente visível neste repositório; portanto, a presença efetiva de tags do Google Analytics, Google Ads ou AdSense depende das configurações da conta do GTM e das respectivas contas Google. Prestadores podem tratar dados conforme seus próprios termos e políticas.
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
          Os dados de contato e inscrição são mantidos pelo período necessário para atender à finalidade, cumprir obrigações aplicáveis e tratar pedidos de cancelamento ou exclusão. Registros técnicos e backups também seguem as políticas de retenção dos provedores. Não declaramos um prazo único para logs sem confirmação da configuração do serviço.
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
