import { createFileRoute, Link } from "@tanstack/react-router";
import logo from "@/assets/logo-robot.webp";

const canonicalUrl = "https://digitaltech.digital/politica-de-privacidade";

export const Route = createFileRoute("/politica-de-privacidade")({
  head: () => ({
    meta: [
      { title: "Política de Privacidade — DigitalTech" },
      {
        name: "description",
        content: "Saiba como o DigitalTech trata dados pessoais, utiliza tecnologias de armazenamento e gerencia preferências de privacidade.",
      },
      { property: "og:title", content: "Política de Privacidade — DigitalTech" },
      {
        property: "og:description",
        content: "Informações sobre dados pessoais, cookies, serviços de terceiros e direitos previstos na LGPD.",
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
          <Link to="/" className="text-[13px] text-[var(--text-secondary)] hover:text-[var(--text-primary)]">
            ← Início
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-2xl px-6 pt-16 pb-24 prose prose-invert">
        <div className="text-[11px] uppercase tracking-[0.22em] text-[var(--text-secondary)]">Privacidade · LGPD</div>
        <h1 className="mt-2 font-display text-3xl font-bold text-[var(--text-primary)] md:text-4xl">
          Política de Privacidade
        </h1>
        <p className="mt-3 text-[14px] text-[var(--text-secondary)]">Última atualização: 18 de dezembro de 2026</p>

        <Section title="1. Responsável pelo portal">
          O DigitalTech é um portal independente de tecnologia mantido por Michel Freitas. Para dúvidas,
          solicitações sobre dados pessoais ou exercício de direitos, utilize o formulário da página{" "}
          <Link to="/contato" className="text-[color:var(--primary-cyan)]">Contato</Link>.
          Esta identificação não representa, por si só, uma designação formal de encarregado de dados.
        </Section>

        <Section title="2. Dados tratados">
          <ul className="list-disc pl-5">
            <li>
              Quando você envia o formulário de contato ou orçamento: nome, e-mail, telefone informado,
              assunto/serviço e mensagem. O código do site encaminha esses dados para registro no CRM
              armazenado no Neon PostgreSQL.
            </li>
            <li>
              Quando você se inscreve na área de novidades: nome informado, e-mail ou telefone/WhatsApp,
              canal escolhido e origem da inscrição. A inscrição depende de autorização explícita.
            </li>
            <li>
              Para registrar preferências de privacidade: categorias escolhidas e data de atualização,
              armazenadas no armazenamento local do navegador sob a chave técnica dt-consent.
            </li>
            <li>
              Ao acessar o portal, a infraestrutura de hospedagem e segurança pode processar dados
              técnicos de requisição, como endereço IP, navegador, horário e URL solicitada, conforme
              os registros e configurações dos provedores.
            </li>
          </ul>
        </Section>

        <Section title="3. Finalidades e bases de tratamento">
          Os dados enviados nos formulários são utilizados para responder solicitações, prestar o
          atendimento solicitado, administrar inscrições e proteger o portal contra abuso. Dados de
          análise e publicidade somente devem ser tratados de acordo com a escolha registrada no painel
          de preferências e com a configuração efetiva das tags. As bases legais aplicáveis dependem da
          finalidade concreta, podendo incluir procedimentos preliminares solicitados pelo titular,
          execução de relação, consentimento ou legítimo interesse quando juridicamente cabível.
        </Section>

        <Section title="4. Infraestrutura e compartilhamento">
          O site é hospedado na Vercel. O código utiliza Neon PostgreSQL para armazenar registros de
          contato/CRM e inscrições. O site carrega o contêiner do Google Tag Manager identificado como
          GTM-PZC3627S em produção. O contêiner pode administrar tags de medição e publicidade; a lista
          e o comportamento das tags configuradas dentro da conta do GTM devem ser conferidos no próprio
          painel do Google, pois não são integralmente visíveis neste repositório.
          <p className="mt-3">
            O código do site implementa Google Consent Mode com estado padrão negado para armazenamento
            de análise e publicidade e atualiza esses estados conforme as preferências. No modo avançado,
            tags compatíveis podem enviar sinais sem cookies mesmo quando o armazenamento está negado.
            A efetiva presença de Google Analytics 4, Google Ads ou AdSense depende das tags e contas
            habilitadas. Não afirmamos que a conta AdSense esteja aprovada ou que anúncios estejam ativos.
          </p>
          <p className="mt-3">
            Vercel, Neon e Google podem tratar dados conforme seus próprios termos, políticas e funções
            como operadores ou prestadores independentes. Dados não são vendidos pelo DigitalTech.
          </p>
        </Section>

        <Section title="5. Cookies e tecnologias semelhantes">
          O painel de preferências separa:
          <ul className="list-disc pl-5">
            <li><strong>Necessários:</strong> recursos essenciais de segurança e funcionamento.</li>
            <li><strong>Estatísticos:</strong> tecnologias de análise de audiência, se configuradas.</li>
            <li><strong>Publicidade:</strong> armazenamento e tratamento relacionados à medição e personalização de anúncios, se configurados.</li>
          </ul>
          As categorias estatísticas e de publicidade começam negadas. Você pode aceitar todas, rejeitar
          as opcionais ou configurar cada categoria separadamente. A escolha fica armazenada localmente
          por até 180 dias e pode ser alterada pelo link “Preferências de cookies” no rodapé. A escolha
          registrada no navegador não substitui as configurações de tags que precisam estar corretamente
          definidas no Google Tag Manager.
        </Section>

        <Section title="6. Retenção e segurança">
          Os dados de contato e inscrição são mantidos pelo período necessário para atender à finalidade,
          cumprir obrigações aplicáveis, manter registros legítimos e tratar solicitações de cancelamento
          ou exclusão. Os prazos concretos também dependem das políticas de retenção e backup dos
          provedores utilizados. O DigitalTech adota controles técnicos disponíveis na aplicação e em
          seus provedores, mas nenhum sistema conectado à internet pode garantir segurança absoluta.
        </Section>

        <Section title="7. Direitos dos titulares">
          Nos termos da LGPD, você pode solicitar confirmação do tratamento, acesso, correção,
          anonimização, bloqueio, eliminação quando cabível, portabilidade, informação sobre
          compartilhamentos e revogação do consentimento. Envie sua solicitação pela página{" "}
          <Link to="/contato" className="text-[color:var(--primary-cyan)]">Contato</Link>.
          Poderemos solicitar informações razoáveis para confirmar a identidade antes de atender ao pedido.
        </Section>

        <Section title="8. Crianças e adolescentes">
          O portal não é direcionado especificamente a crianças. Caso identifique tratamento indevido
          de dados de criança ou adolescente, entre em contato para que a situação seja avaliada e tratada
          conforme a legislação aplicável.
        </Section>

        <Section title="9. Alterações nesta política">
          Esta política poderá ser atualizada para refletir mudanças no site, nos serviços utilizados
          ou na legislação. A data no início da página indica a revisão mais recente.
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
