import { createFileRoute, Link } from "@tanstack/react-router";
import logo from "@/assets/logo-robot.webp";

const canonicalUrl = "https://www.digitaltech.digital/politica-de-privacidade";

export const Route = createFileRoute("/politica-de-privacidade")({
  head: () => ({
    meta: [
      { title: "Política de Privacidade — DigitalTech" },
      {
        name: "description",
        content:
          "Saiba como o DigitalTech trata dados pessoais, utiliza tecnologias de armazenamento e gerencia preferências de privacidade.",
      },
      { property: "og:title", content: "Política de Privacidade — DigitalTech" },
      {
        property: "og:description",
        content:
          "Informações sobre dados pessoais, cookies, serviços de terceiros e direitos previstos na LGPD.",
      },
      { property: "og:type", content: "website" },
      { property: "og:url", content: canonicalUrl },
      { name: "twitter:card", content: "summary" },
    ],
    links: [{ rel: "canonical", href: canonicalUrl }],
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
          Privacidade · LGPD
        </div>
        <h1 className="mt-2 font-display text-3xl font-bold text-[var(--text-primary)] md:text-4xl">
          Política de Privacidade
        </h1>
        <p className="mt-3 text-[14px] text-[var(--text-secondary)]">
          Última atualização: 18 de dezembro de 2026
        </p>

        <Section title="1. Responsável pelo portal">
          O DigitalTech é um portal independente de tecnologia mantido por Michel Freitas. Para
          dúvidas, solicitações sobre dados pessoais ou exercício de direitos, utilize a página{" "}
          <Link to="/contato" className="text-[color:var(--primary-cyan)]">
            Contato
          </Link>
          . Esta identificação não representa, por si só, uma designação formal de encarregado de
          dados.
        </Section>

        <Section title="2. Dados tratados">
          <ul className="list-disc pl-5">
            <li>
              Quando você envia o formulário de contato ou orçamento: nome, e-mail, telefone,
              serviço de interesse e mensagem. O código do site registra esses dados no CRM
              armazenado no Neon PostgreSQL, junto da autorização, data e origem do consentimento.
            </li>
            <li>
              Quando você se inscreve na área de novidades: nome informado, e-mail ou
              telefone/WhatsApp, canal escolhido, autorização para receber comunicações, data e
              origem do consentimento.
            </li>
            <li>
              Dados técnicos de requisição, como endereço IP, navegador, horário e páginas
              solicitadas, que podem constar nos registros da infraestrutura de hospedagem.
            </li>
            <li>
              Preferências de privacidade, armazenadas localmente no navegador sob a chave técnica
              dt-consent.
            </li>
          </ul>
        </Section>

        <Section title="3. Finalidades e bases de tratamento">
          Os dados enviados nos formulários são utilizados para responder solicitações, prestar o
          atendimento solicitado, administrar inscrições autorizadas e proteger o portal contra
          abuso. Tecnologias de análise e publicidade somente devem ser utilizadas conforme a
          escolha registrada no painel e a configuração efetiva das tags. As bases legais dependem
          da finalidade concreta e podem incluir procedimentos solicitados pelo titular, execução de
          relação, consentimento ou legítimo interesse quando juridicamente cabível. O DigitalTech
          não vende dados pessoais.
        </Section>

        <Section title="4. Infraestrutura e compartilhamento">
          O site é hospedado na Vercel e utiliza Neon PostgreSQL para armazenar registros de contato, CRM e inscrições.
          O código carrega o Google Tag Manager com o identificador GTM-PZC3627S em produção.
          A configuração interna do contêiner não é integralmente visível neste repositório;
          portanto, a presença efetiva de tags do Google Analytics, Google Ads ou AdSense depende
          das configurações da conta do GTM e das respectivas contas Google. Prestadores podem
          tratar dados conforme seus próprios termos e políticas.
          <p className="mt-3">
            O código implementa Google Consent Mode com estado padrão negado para armazenamento de
            análise e publicidade e atualiza esses estados conforme as preferências. No modo
            avançado, tags compatíveis podem transmitir sinais sem cookies quando o armazenamento
            está negado. Isso não significa que Analytics ou AdSense estejam necessariamente ativos
            ou aprovados.
          </p>
        </Section>

        <Section title="5. Cookies e tecnologias semelhantes">
          O painel separa tecnologias necessárias, estatísticas e publicidade. As categorias de
          estatística e publicidade começam negadas e só são atualizadas conforme a escolha do
          visitante. Você pode aceitar todas, rejeitar as opcionais ou configurar cada categoria
          separadamente. A escolha é armazenada localmente por até 180 dias e pode ser alterada pelo
          link “Preferências de cookies” no rodapé. O armazenamento local da preferência não
          substitui a configuração correta das tags no Google Tag Manager.
        </Section>

        <Section title="6. Retenção e segurança">
          Os dados de contato e inscrição são mantidos pelo período necessário para atender à
          finalidade, cumprir obrigações aplicáveis e tratar pedidos de cancelamento ou exclusão.
          Registros técnicos e backups também seguem as políticas de retenção dos provedores. Não
          declaramos um prazo único para logs sem confirmação da configuração do serviço. O
          DigitalTech adota controles técnicos disponíveis na aplicação e nos provedores, mas nenhum
          sistema conectado à internet pode garantir segurança absoluta.
        </Section>

        <Section title="7. Direitos dos titulares">
          Nos termos da LGPD, você pode solicitar confirmação do tratamento, acesso, correção,
          anonimização, bloqueio, eliminação quando cabível, portabilidade, informação sobre
          compartilhamentos e revogação do consentimento. Envie sua solicitação pela página{" "}
          <Link to="/contato" className="text-[color:var(--primary-cyan)]">
            Contato
          </Link>
          . Poderemos solicitar informações razoáveis para confirmar sua identidade antes de atender
          ao pedido.
        </Section>

        <Section title="8. Alterações nesta política">
          Esta política poderá ser atualizada para refletir mudanças no portal, nos serviços
          utilizados ou na legislação. A data no início da página indica a revisão mais recente.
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
