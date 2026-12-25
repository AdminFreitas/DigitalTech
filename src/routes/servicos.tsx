/* eslint-disable prettier/prettier */

import { createFileRoute } from "@tanstack/react-router";
import { getServiceContactUrl, trackServiceWhatsAppClick } from "@/lib/contato";
import { ResponsiveSectionImage } from "@/components/ResponsiveSectionImage";
import {
  ArrowRight,
  Check,
  Code2,
  Database,
  Globe2,
  MessageCircle,
  Network,
  Workflow,
  ChevronDown,
} from "lucide-react";

const servicos = [
  {
    numero: "01",
    titulo: "Criação de sites e landing pages",
    resumo: "Presença digital profissional para apresentar sua empresa, seus produtos ou seus serviços.",
    itens: ["Sites institucionais e profissionais", "Landing pages para campanhas e divulgação", "Formulários e integração com canais de contato", "Manutenção e melhorias de sites existentes"],
    icone: Globe2,
    destaque: true,
  },
  {
    numero: "02",
    titulo: "Automação de processos com Python",
    resumo: "Menos tarefas repetitivas e mais organização no fluxo de trabalho.",
    itens: ["Automação de rotinas e tarefas", "Leitura, tratamento e organização de planilhas", "Geração de relatórios", "Integração entre sistemas, conforme viabilidade técnica"],
    icone: Workflow,
    destaque: true,
  },
  {
    numero: "03",
    titulo: "Banco de dados e SQL",
    resumo: "Estruturação e consulta de informações para aplicações e processos.",
    itens: ["Modelagem inicial de dados", "Criação de tabelas e relacionamentos", "Consultas SQL e relatórios", "Integração de banco de dados com aplicações"],
    icone: Database,
    destaque: false,
  },
  {
    numero: "04",
    titulo: "Desenvolvimento de sistemas web",
    resumo: "Aplicações sob medida para necessidades específicas de profissionais e pequenos negócios.",
    itens: ["Sistemas de cadastro e consulta", "Painéis administrativos", "Aplicações web", "Análise de requisitos e viabilidade antes da proposta"],
    icone: Code2,
    destaque: false,
  },
  {
    numero: "05",
    titulo: "CRM e organização comercial",
    resumo: "Ferramentas para organizar clientes, oportunidades, atendimentos e processos de vendas.",
    itens: ["Cadastro e histórico de clientes", "Funil de oportunidades", "Painéis e relatórios", "Automação de tarefas comerciais"],
    icone: Workflow,
    destaque: true,
  },
  {
    numero: "06",
    titulo: "Chatbots e aplicativos",
    resumo: "Experiências digitais para atender, orientar e aproximar seu negócio das pessoas.",
    itens: ["Chatbots para dúvidas e triagem", "Integração com canais de atendimento", "Aplicativos e experiências responsivas", "Protótipo e validação antes do desenvolvimento"],
    icone: MessageCircle,
    destaque: false,
  },
  {
    numero: "07",
    titulo: "Infraestrutura e suporte tecnológico",
    resumo: "Apoio técnico em conectividade e infraestrutura, conforme escopo e disponibilidade de atendimento.",
    itens: ["Diagnóstico básico de conectividade", "Configuração e organização de redes", "Cabeamento e conectividade", "Orientação e suporte técnico delimitado"],
    icone: Network,
    destaque: false,
  },
];

const etapas = [
  ["01", "Você apresenta sua necessidade", "Conte o que deseja resolver, melhorar ou desenvolver."],
  ["02", "Analisamos o projeto", "Entendemos o objetivo, os requisitos e a viabilidade técnica."],
  ["03", "Você recebe uma proposta", "Definimos escopo, entregas, prazo estimado e investimento."],
  ["04", "Começamos o trabalho", "Com a proposta aprovada, iniciamos conforme o planejamento."],
];

const perguntas = [
  ["Como funciona a solicitação de orçamento?", "Você descreve sua necessidade pela página de contato. A proposta depende do escopo, dos requisitos e da complexidade do projeto."],
  ["Os serviços têm preço fixo?", "Não há tabela fixa nesta etapa. Cada orçamento é elaborado conforme as entregas, a complexidade e o prazo necessários."],
  ["Vocês atendem pessoas físicas e empresas?", "A proposta é atender profissionais autônomos, pequenos negócios e empresas, avaliando cada solicitação."],
  ["É possível contratar apenas uma melhoria em um site ou sistema existente?", "Sim. A possibilidade depende da tecnologia utilizada, do acesso ao projeto e da análise técnica inicial."],
  ["Todos os projetos são aceitos?", "Não. Antes de enviar uma proposta, avaliamos se a necessidade está dentro do escopo e da capacidade de execução."],
];

export const Route = createFileRoute("/servicos")({
  head: () => ({
    meta: [
      { title: "Serviços de Tecnologia e Desenvolvimento | DigitalTech" },
      {
        name: "description",
        content: "Conheça os serviços DigitalTech: sites, automações, banco de dados, sistemas web, CRM, chatbots, aplicativos e infraestrutura. Solicite uma avaliação do seu projeto.",
      },
      { property: "og:title", content: "Serviços de Tecnologia | DigitalTech" },
      {
        property: "og:description",
        content: "Soluções digitais para profissionais e pequenos negócios. Apresente seu projeto ao DigitalTech.",
      },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "https://www.digitaltech.digital/servicos" },
    ],
    links: [{ rel: "canonical", href: "https://www.digitaltech.digital/servicos" }],
  }),
  component: ServicosPage,
});

function ServicosPage() {

  return (
    <div className="min-h-screen">
      <main>
        <section className="relative isolate overflow-hidden border-b border-[var(--glass-border)]">
          <div
            aria-hidden
            className="pointer-events-none absolute -top-40 left-1/2 -z-10 h-[520px] w-[900px] -translate-x-1/2 rounded-full opacity-40 blur-3xl"
            style={{ background: "radial-gradient(closest-side, rgba(0,212,255,0.24), transparent 72%)" }}
          />
          <div className="mx-auto grid max-w-6xl gap-10 px-6 pb-20 pt-28 md:grid-cols-[1fr_0.58fr] md:items-center md:gap-14 md:pb-28 md:pt-36">
            <div className="max-w-3xl">
              <div className="inline-flex items-center gap-2 rounded-full border border-[color:var(--primary-cyan)]/30 bg-[color:var(--primary-cyan)]/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-[var(--primary-cyan)]">
                <span className="h-1.5 w-1.5 rounded-full bg-[var(--primary-cyan)]" />
                Soluções tecnológicas
              </div>
              <h1 className="mt-6 font-display text-4xl font-bold leading-tight tracking-tight text-[var(--text-primary)] md:text-6xl">
                Sua ideia merece uma <span className="text-[var(--primary-cyan)]">solução digital.</span>
              </h1>
              <p className="mt-6 max-w-2xl text-base leading-relaxed text-[var(--text-secondary)] md:text-lg">
                Desenvolvimento de sites, automações e soluções tecnológicas para profissionais e negócios que querem trabalhar melhor e fortalecer sua presença digital.
              </p>
              <div className="mt-9 flex flex-col gap-3 sm:flex-row">
                <a
                  href={getServiceContactUrl("um serviço DigitalTech")}
                  onClick={() => trackServiceWhatsAppClick("um serviço DigitalTech")}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-[var(--primary-cyan)] px-6 py-3 text-sm font-bold text-[var(--bg-primary)] transition-transform hover:-translate-y-0.5"
                >
                  Solicitar orçamento no WhatsApp <ArrowRight className="h-4 w-4" />
                </a>
                <a
                  href="#servicos"
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-[var(--glass-border)] px-6 py-3 text-sm font-semibold text-[var(--text-primary)] transition-colors hover:border-[color:var(--primary-cyan)]"
                >
                  Conhecer os serviços <ChevronDown className="h-4 w-4" />
                </a>
              </div>
              <p className="mt-4 text-xs text-[var(--text-muted)]">
                Cada solicitação passa por uma avaliação de escopo e viabilidade antes da proposta.
              </p>
            </div>
            <div className="relative mx-auto w-full max-w-[280px] md:max-w-none">
              <div className="absolute -inset-3 rounded-[2rem] bg-[radial-gradient(circle,rgba(0,212,255,.22),transparent_68%)] blur-2xl" aria-hidden="true" />
              <div className="relative overflow-hidden rounded-[1.75rem] border border-[color:var(--primary-cyan)]/30 bg-[var(--bg-card)] p-2 shadow-[0_24px_80px_rgba(0,212,255,.12)]">
                <ResponsiveSectionImage alt="Painel digital com gráficos e indicadores para ilustrar os serviços DigitalTech" desktopSrc="/images/sections/servicos-digitaltech-desktop.jpg" mobileSrc="/images/sections/servicos-digitaltech-mobile.jpg" width={1200} height={800} mobileWidth={736} mobileHeight={736} loading="eager" fetchPriority="high" className="block aspect-[3/2] w-full rounded-[1.25rem] object-cover md:aspect-[3/2]" />
                <video className="mt-3 aspect-video w-full rounded-[1.25rem] object-cover" autoPlay muted loop playsInline preload="metadata" poster="/media/servicos-digitaltech-dashboard-poster.jpg" aria-label="Demonstração visual de um dashboard de produtividade">
                  <source src="/media/servicos-digitaltech-dashboard.mp4" type="video/mp4" />
                </video>
                <p className="px-2 pb-1 pt-3 text-center text-[10px] font-semibold uppercase tracking-[.18em] text-[var(--text-muted)]">Ideias que viram sistemas</p>
              </div>
            </div>
          </div>
        </section>

        <section id="servicos" className="mx-auto max-w-6xl scroll-mt-24 px-6 py-20 md:py-24">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--secondary-jade)]">O que fazemos</p>
            <h2 className="mt-3 font-display text-3xl font-bold text-[var(--text-primary)] md:text-4xl">Tecnologia aplicada às suas necessidades</h2>
            <p className="mt-4 text-sm leading-relaxed text-[var(--text-secondary)] md:text-base">
              Conheça as áreas de atuação. O escopo final é definido depois de entendermos o que você precisa.
            </p>
          </div>

          <div className="mt-10 grid gap-5 md:grid-cols-2">
            {servicos.map((servico) => {
              const Icone = servico.icone;
              return (
                <article
                  key={servico.numero}
                  className={`group rounded-2xl border p-6 transition-all duration-300 hover:-translate-y-1 hover:border-[rgba(0,212,255,0.45)] md:p-7 ${servico.destaque ? "border-[rgba(0,212,255,0.28)] bg-[linear-gradient(145deg,rgba(0,212,255,0.08),rgba(22,31,48,0.62)_55%)]" : "border-[var(--glass-border)] bg-[rgba(22,31,48,0.5)]"}`}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-[color:var(--primary-cyan)]/25 bg-[color:var(--primary-cyan)]/10 text-[var(--primary-cyan)]">
                      <Icone className="h-6 w-6" aria-hidden="true" />
                    </div>
                    <span className="font-display text-sm font-semibold tracking-widest text-[var(--text-muted)]">{servico.numero}</span>
                  </div>
                  <h3 className="mt-6 font-display text-xl font-semibold text-[var(--text-primary)]">{servico.titulo}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)]">{servico.resumo}</p>
                  <ul className="mt-5 space-y-2.5">
                    {servico.itens.map((item) => (
                      <li key={item} className="flex items-start gap-2.5 text-sm text-[var(--text-secondary)]">
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-[var(--secondary-jade)]" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                  <a
                    href={getServiceContactUrl(servico.titulo)}
                    onClick={() => trackServiceWhatsAppClick(servico.titulo)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-7 inline-flex items-center gap-2 text-sm font-semibold text-[var(--primary-cyan)] transition-colors hover:text-white"
                  >
                    Solicitar orçamento <ArrowRight className="h-4 w-4" />
                  </a>
                </article>
              );
            })}
          </div>
        </section>

        <section className="border-y border-[var(--glass-border)] bg-[rgba(22,31,48,0.28)]">
          <div className="mx-auto grid max-w-6xl gap-10 px-6 py-20 md:grid-cols-[0.8fr_1.2fr] md:py-24">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--secondary-jade)]">Processo transparente</p>
              <h2 className="mt-3 font-display text-3xl font-bold text-[var(--text-primary)] md:text-4xl">Como funciona?</h2>
              <p className="mt-4 text-sm leading-relaxed text-[var(--text-secondary)]">
                Um processo direto, com alinhamento antes de começar e escopo definido para evitar surpresas.
              </p>
            </div>
            <ol className="space-y-4">
              {etapas.map(([numero, titulo, descricao]) => (
                <li key={numero} className="flex gap-4 rounded-xl border border-[var(--glass-border)] bg-[rgba(11,16,32,0.45)] p-5">
                  <span className="font-display text-lg font-bold text-[var(--primary-cyan)]">{numero}</span>
                  <div>
                    <h3 className="font-semibold text-[var(--text-primary)]">{titulo}</h3>
                    <p className="mt-1 text-sm text-[var(--text-secondary)]">{descricao}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section id="depoimentos" className="border-y border-[var(--glass-border)] bg-[var(--bg-secondary)]/35">
          <div className="mx-auto max-w-6xl px-6 py-20 md:py-24">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--secondary-jade)]">Experiências reais</p>
            <h2 className="mt-3 font-display text-3xl font-bold text-[var(--text-primary)] md:text-4xl">Depoimentos de clientes</h2>
            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[var(--text-secondary)]">Esta área será preenchida com avaliações reais, autorizadas pelos clientes, sobre projetos, atendimento e resultados.</p>
            <div className="mt-8 rounded-2xl border border-dashed border-[var(--glass-border)] bg-[rgba(22,31,48,0.45)] p-7">
              <p className="text-sm font-semibold text-[var(--text-primary)]">Ainda não há depoimentos publicados</p>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[var(--text-muted)]">Não usamos nomes, empresas ou resultados sem autorização. Quando os textos aprovados forem enviados, eles poderão ser organizados nesta seção.</p>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-6 py-20 md:py-24">
          <div className="grid gap-8 rounded-3xl border border-[rgba(0,212,255,0.25)] bg-[linear-gradient(120deg,rgba(0,212,255,0.10),rgba(22,31,48,0.62)_55%,rgba(61,220,151,0.06))] p-7 md:grid-cols-[1fr_auto] md:items-center md:p-10">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--primary-cyan)]">Vamos conversar</p>
              <h2 className="mt-3 font-display text-2xl font-bold text-[var(--text-primary)] md:text-3xl">Conte o que você precisa desenvolver.</h2>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[var(--text-secondary)]">
                Envie os detalhes iniciais. Vamos avaliar a necessidade e verificar a melhor forma de atender ao projeto.
              </p>
            </div>
            <a
              href={getServiceContactUrl("um projeto personalizado")}
              onClick={() => trackServiceWhatsAppClick("um projeto personalizado")}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full bg-[var(--primary-cyan)] px-6 py-3 text-sm font-bold text-[var(--bg-primary)] transition-transform hover:-translate-y-0.5"
            >
              Falar pelo WhatsApp <MessageCircle className="h-4 w-4" />
            </a>
          </div>
        </section>

        <section className="mx-auto max-w-4xl px-6 pb-24">
          <div className="mb-8">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--secondary-jade)]">Dúvidas comuns</p>
            <h2 className="mt-3 font-display text-3xl font-bold text-[var(--text-primary)]">Perguntas frequentes</h2>
          </div>
          <div className="space-y-3">
            {perguntas.map(([pergunta, resposta]) => (
              <details key={pergunta} className="faq-item">
                <summary>{pergunta}</summary>
                <div>{resposta}</div>
              </details>
            ))}
          </div>
          <div className="mt-10 flex flex-col items-start justify-between gap-4 border-t border-[var(--glass-border)] pt-7 sm:flex-row sm:items-center">
            <div>
              <h3 className="font-semibold text-[var(--text-primary)]">Ainda tem dúvidas?</h3>
              <p className="mt-1 text-sm text-[var(--text-secondary)]">Entre em contato para explicar sua necessidade.</p>
            </div>
            <a href="/contato" className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--primary-cyan)] hover:text-white">
              Enviar uma mensagem pelo formulário <ArrowRight className="h-4 w-4" />
            </a>
          </div>
        </section>
      </main>
    </div>
  );
}
