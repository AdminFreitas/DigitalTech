/* eslint-disable prettier/prettier, @typescript-eslint/no-explicit-any */

import { createFileRoute, Link } from "@tanstack/react-router";
import { formatarData } from "@/lib/content";
import { getArtigos } from "@/lib/artigos";
import { getNoticias } from "@/lib/noticias";
import { getRadarUpdates } from "@/lib/radar";
import { getInvestigacoes } from "@/lib/investigacoes";
import Shuffle from "@/components/Shuffle";
import { RadarHomeSection } from "@/components/radar/RadarHomeSection";
import { ResponsiveSectionImage } from "@/components/ResponsiveSectionImage";
import { InvestigacaoHomeSection } from "@/components/investigacao/InvestigacaoHomeSection";
import { NewsletterSection } from "@/components/NewsletterSection";
import { EditorialHighlights } from "@/components/editorial/EditorialHighlights";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "DigitalTech — Notícias, artigos e investigação em tecnologia" },
      { name: "description", content: "Um portal editorial independente sobre tecnologia, inteligência artificial, programação, dados e segurança digital." },
      { property: "og:type", content: "website" },
      { property: "og:title", content: "DigitalTech — Tecnologia em um Minuto" },
      { property: "og:description", content: "Notícias, análises, artigos e investigações sobre o universo digital." },
      { property: "og:url", content: "https://www.digitaltech.digital/" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "https://www.digitaltech.digital/" }],
  }),
  loader: async () => {
    // Cada editoria falha de forma independente: uma consulta indisponível
    // nunca deve impedir a renderização da página inicial.
    const [artigosResult, noticiasResult, radarResult, investigacoesResult] =
      await Promise.allSettled([
        getArtigos(),
        getNoticias(),
        getRadarUpdates({ data: { limit: 30, offset: 0 } }),
        getInvestigacoes({ data: { limit: 30, offset: 0 } }),
      ]);

    if (artigosResult.status === "rejected") {
      console.error("Falha ao carregar artigos na Home:", artigosResult.reason);
    }
    if (noticiasResult.status === "rejected") {
      console.error("Falha ao carregar notícias na Home:", noticiasResult.reason);
    }
    if (radarResult.status === "rejected") {
      console.error("Falha ao carregar Radar Tech na Home:", radarResult.reason);
    }
    if (investigacoesResult.status === "rejected") {
      console.error("Falha ao carregar investigações na Home:", investigacoesResult.reason);
    }

    return {
      artigos: artigosResult.status === "fulfilled" ? artigosResult.value : [],
      noticias: noticiasResult.status === "fulfilled" ? noticiasResult.value : [],
      radar:
        radarResult.status === "fulfilled"
          ? radarResult.value
          : { ok: true as const, items: [], hasMore: false },
      investigacoes:
        investigacoesResult.status === "fulfilled" ? investigacoesResult.value : [],
    };
  },
  component: Home,
});

function dataISO(value: unknown) {
  if (!value) return "";
  return value instanceof Date ? value.toISOString().slice(0, 10) : String(value).slice(0, 10);
}

function Home() {
  const { artigos, noticias, radar, investigacoes } = Route.useLoaderData();
  const publicacoes = [
    ...artigos.map((item) => ({
      id: "artigo-" + item.id,
      href: "/artigos/" + item.slug,
      title: item.titulo,
      category: item.categoria,
      image: item.imagem_url,
      summary: item.resumo,
      dataPublicacao: item.data_publicacao,
      metaExtra: item.tempo_leitura ? item.tempo_leitura + " min de leitura" : "",
    })),
    ...noticias.map((item) => ({
      id: "noticia-" + item.id,
      href: "/noticias/" + item.slug,
      title: item.titulo,
      category: item.categoria_nome || "Notícias",
      image: item.cover_image,
      summary: item.resumo,
      dataPublicacao: item.data_publicacao,
      metaExtra: item.fonte || "",
    })),
    ...investigacoes.map((item) => ({
      id: "investigacao-" + item.id,
      href: "/investigacao-digital/" + item.slug,
      title: item.titulo,
      category: item.subcategoria || "Investigação Digital",
      image: item.imagem_url,
      summary: item.resumo,
      dataPublicacao: item.data_publicacao,
      metaExtra: item.tempo_leitura ? item.tempo_leitura + " min de leitura" : "",
    })),
    ...(radar.ok ? radar.items : []).map((item) => ({
      id: "radar-" + item.id,
      href: "/radar-tech/" + item.id,
      title: item.title,
      category: item.categoria || "Radar Tech",
      image: item.imagem_url,
      summary: item.resumo,
      dataPublicacao: item.data_atualizacao,
      metaExtra: "Radar Tech",
    })),
  ].sort((a, b) => {
    const diferenca = new Date(String(b.dataPublicacao)).getTime() - new Date(String(a.dataPublicacao)).getTime();
    return diferenca || b.id.localeCompare(a.id);
  });
  const [destaque, ...restantes] = publicacoes;
  const secundarios = restantes.slice(0, 2);
  const idsDestaques = new Set(publicacoes.slice(0, 3).map((item) => item.id));
  const noticiasDisponiveis = noticias.filter((item) => !idsDestaques.has("noticia-" + item.id));
  const artigosDisponiveis = artigos.filter((item) => !idsDestaques.has("artigo-" + item.id));
  const radarDisponivel = { ...radar, items: radar.ok ? radar.items.filter((item) => !idsDestaques.has("radar-" + item.id)) : [] };
  const noticiaDestaque = noticiasDisponiveis[0];
  const noticiasRecentes = noticiasDisponiveis.slice(1, 3);
  const artigosDaSecao = artigosDisponiveis.slice(0, 3);

  return (
    <main className="min-h-screen bg-[var(--bg-primary)] text-[var(--text-primary)]">
      <section className="border-b border-[var(--glass-border)] bg-[radial-gradient(ellipse_at_top,rgba(0,212,255,.12),transparent_55%),linear-gradient(180deg,#101a30,#0b1020)]">
        <div className="mx-auto max-w-7xl px-5 pb-0 pt-[4.5rem] text-center md:px-8 md:pb-0 md:pt-20">
          <Shuffle
            tag="h1"
            text="DIGITALTECH"
            textAlign="center"
            className="font-display text-4xl font-bold leading-none tracking-tight text-[var(--text-primary)] md:text-6xl"
            fontSpec='700 1em "Plus Jakarta Sans"'
            effect="slide"
            shuffleDirection="right"
            duration={0.35}
            animationMode="evenodd"
            shuffleTimes={1}
            ease="power3.out"
            stagger={0.03}
            threshold={0.1}
            triggerOnce
            triggerOnHover
            hoverRadius={0}
            motionBlur={false}
            respectReducedMotion
            maxDelay={0}
            scrambleCharset=""
            loop={false}
            loopDelay={0}
          />
          <h2 className="mt-2 font-display text-base font-semibold text-[var(--secondary-jade)] md:text-xl">
            Tecnologia em um Minuto
          </h2>
        </div>
      </section>

      <div className="-mt-[var(--header-clearance)] pt-3">
        {destaque ? (
          <EditorialHighlights
            label="Últimas publicações de todas as editorias"
            featured={{
              href: destaque.href,
              title: destaque.title,
              category: destaque.category,
              image: destaque.image,
              summary: destaque.summary,
              meta: [formatarData(dataISO(destaque.dataPublicacao)), destaque.metaExtra].filter(Boolean).join(" · "),
            }}
            secondary={secundarios.map((item) => ({
              href: item.href,
              title: item.title,
              category: item.category,
              image: item.image,
              summary: item.summary,
              meta: formatarData(dataISO(item.dataPublicacao)),
            }))}
          />
        ) : <EmptySection title="Publicações em preparação" text="As publicações aparecerão nesta área assim que forem publicadas." />}
      </div>

      <InvestigacaoHomeSection investigations={investigacoes} />

      <section className="border-y border-[var(--glass-border)] bg-[var(--bg-secondary)]/40 pt-0 pb-3">
        <div className="mx-auto max-w-7xl px-5 md:px-8">
          <SectionHeading eyebrow="Acompanhe o setor" title="Notícias" href="/noticias" linkLabel="Ver todas as notícias" />
        </div>
        {noticiaDestaque ? (
          <EditorialHighlights
            label="Notícias em destaque"
            compactSpacing
            featured={{
              href: `/noticias/${noticiaDestaque.slug}`,
              title: noticiaDestaque.titulo,
              category: noticiaDestaque.categoria_nome,
              image: noticiaDestaque.cover_image,
              summary: noticiaDestaque.resumo,
              meta: formatarData(dataISO(noticiaDestaque.data_publicacao)),
            }}
            secondary={noticiasRecentes.map((item) => ({
              href: `/noticias/${item.slug}`,
              title: item.titulo,
              category: item.categoria_nome,
              image: item.cover_image,
              summary: item.resumo,
              meta: formatarData(dataISO(item.data_publicacao)),
            }))}
          />
        ) : <p className="mx-auto max-w-7xl px-5 py-8 text-sm text-[var(--text-secondary)]">Nenhuma notícia publicada no momento.</p>}
      </section>

      <section className="mx-auto max-w-7xl px-5 pt-0 pb-3 md:px-8">
        <Link to="/servicos" className="group grid overflow-hidden rounded-3xl border border-cyan-300/25 bg-[#0b1425] transition hover:border-cyan-300/60 md:min-h-[270px] md:grid-cols-[1.05fr_.95fr]">
          <div className="relative z-10 flex flex-col items-start justify-center p-7 md:p-10">
            <p className="text-[10px] font-bold uppercase tracking-[.24em] text-cyan-200">Soluções digitais</p>
            <h2 className="mt-3 font-display text-2xl font-extrabold text-white md:text-3xl">Serviços DigitalTech</h2>
            <p className="mt-3 max-w-xl text-sm leading-6 text-white/75 md:text-base">Criação de sites, aplicativos, sistemas web e CRM para organizar processos, atender clientes e fortalecer negócios.</p>
            <span className="mt-5 inline-flex rounded-lg border border-cyan-200/40 bg-cyan-300/10 px-4 py-2.5 text-sm font-bold text-cyan-100 transition group-hover:bg-cyan-300/20">Conhecer serviços →</span>
          </div>
          <div className="relative min-h-[190px] overflow-hidden md:min-h-full">
            <img src="https://res.cloudinary.com/djhg8wqnd/image/upload/c_fill,w_900,h_520,q_auto,f_auto/v1798143187/digitaltech/homepage/servicos-sites-apps-crm-sistemas.webp" alt="Exemplos de sites, aplicativos, painéis de gestão e CRM desenvolvidos como soluções digitais" loading="lazy" className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-[1.03]" />
            <div className="absolute inset-0 bg-gradient-to-r from-[#0b1425] via-[#0b1425]/35 to-transparent md:bg-gradient-to-l md:from-transparent md:via-[#0b1425]/10 md:to-[#0b1425]/20" />
          </div>
        </Link>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-8 md:px-8 md:py-10">
        <SectionHeading eyebrow="Aprofundamento" title="Artigos" href="/artigos" linkLabel="Ver todos os artigos" />
        {artigosDaSecao.length ? (
          <EditorialHighlights
            label="Artigos recentes em destaque"
            compactSpacing
            featured={{
              href: `/artigos/${artigosDaSecao[0].slug}`,
              title: artigosDaSecao[0].titulo,
              category: artigosDaSecao[0].categoria,
              image: artigosDaSecao[0].imagem_url,
              summary: artigosDaSecao[0].resumo,
              meta: [formatarData(dataISO(artigosDaSecao[0].data_publicacao)), artigosDaSecao[0].tempo_leitura ? `${artigosDaSecao[0].tempo_leitura} min de leitura` : ""].filter(Boolean).join(" · "),
            }}
            secondary={artigosDaSecao.slice(1, 3).map((item) => ({
              href: `/artigos/${item.slug}`,
              title: item.titulo,
              category: item.categoria,
              image: item.imagem_url,
              summary: item.resumo,
              meta: formatarData(dataISO(item.data_publicacao)),
            }))}
          />
        ) : <p className="mt-6 text-sm text-[var(--text-secondary)]">Ainda não há artigos recentes publicados.</p>}
      </section>

      <div className="border-y border-[var(--glass-border)] bg-[var(--bg-secondary)]/35"><RadarHomeSection result={radarDisponivel} compactSpacing /></div>
      <section className="mx-auto max-w-7xl px-5 pb-3 md:px-8">
        <Link to="/ferramentas" className="group grid overflow-hidden rounded-3xl border border-violet-300/25 bg-[radial-gradient(ellipse_at_80%_0%,rgba(139,92,246,.2),transparent_45%),linear-gradient(120deg,#17142b,#0b1020)] transition hover:border-violet-300/60 md:grid-cols-[1.05fr_.95fr]">
          <div className="relative z-10 flex flex-col items-start justify-center p-7 md:p-9">
            <p className="text-[10px] font-bold uppercase tracking-[.24em] text-violet-200">Utilidade e produtividade</p><h2 className="mt-3 font-display text-2xl font-extrabold text-white md:text-3xl">Ferramentas Digitais</h2><p className="mt-3 max-w-2xl text-sm leading-6 text-white/70">Acesse utilitários para produtividade, desenvolvimento, análise e tarefas técnicas.</p><span className="mt-5 inline-flex rounded-lg border border-violet-200/40 bg-violet-300/10 px-4 py-2.5 text-sm font-bold text-violet-100 transition group-hover:bg-violet-300/20">Explorar ferramentas →</span>
          </div>
          <div className="relative min-h-[190px] overflow-hidden md:min-h-full">
            <ResponsiveSectionImage alt="Análise de dados em telas de um notebook" desktopSrc="/images/sections/ferramentas-digitais-original.webp" mobileSrc="/images/sections/ferramentas-digitais-original.webp" width={720} height={404} className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-[1.03]" />
            <div className="absolute inset-0 bg-gradient-to-r from-[#17142b] via-[#17142b]/25 to-transparent md:bg-gradient-to-l md:from-transparent md:via-[#17142b]/10 md:to-[#17142b]/20" />
          </div>
        </Link>
      </section>

      <NewsletterSection />

      <section className="mx-auto max-w-7xl px-5 pb-3 md:px-8">
        <Link
          to="/contato"
          className="group grid overflow-hidden rounded-3xl border border-[var(--glass-border)] bg-[var(--bg-card)] transition hover:border-[var(--primary-cyan)]/45 md:grid-cols-[1.05fr_.95fr]"
        >
          <div className="relative z-10 flex flex-col items-start justify-center p-7 md:p-10">
            <p className="text-[10px] font-bold uppercase tracking-[.24em] text-[var(--accent-amber)]">Comunidade</p>
            <h2 className="mt-3 font-display text-2xl font-extrabold text-white md:text-3xl group-hover:text-[var(--primary-cyan)]">Fale com a redação</h2>
            <p className="mt-3 max-w-xl text-sm leading-6 text-[var(--text-secondary)] md:text-base">Envie sugestões de pauta, dúvidas ou propostas de colaboração.</p>
            <span className="mt-5 inline-flex rounded-lg border border-cyan-200/40 bg-cyan-300/10 px-4 py-2.5 text-sm font-bold text-cyan-100 transition group-hover:bg-cyan-300/20">Entrar em contato →</span>
          </div>
          <div className="relative min-h-[190px] overflow-hidden md:min-h-[250px]">
            <ResponsiveSectionImage
              alt="Análise de dados em telas de um notebook"
              desktopSrc="/images/sections/ferramentas-digitais-original.webp"
              mobileSrc="/images/sections/ferramentas-digitais-original.webp"
              width={720}
              height={404}
              className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-[1.03]"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[var(--bg-card)] via-[var(--bg-card)]/25 to-transparent md:bg-gradient-to-l md:from-transparent md:via-[var(--bg-card)]/10 md:to-[var(--bg-card)]/20" />
          </div>
        </Link>
      </section>
    </main>
  );
}

function SectionHeading({ eyebrow, title, href, linkLabel }: { eyebrow: string; title: string; href?: string; linkLabel?: string }) {
  return <div className="flex flex-wrap items-end justify-between gap-3"><div><p className="text-[10px] font-bold uppercase tracking-[.22em] text-[var(--primary-cyan)]">{eyebrow}</p><h2 className="mt-2 font-display text-2xl font-bold md:text-3xl">{title}</h2></div>{href && linkLabel ? <Link to={href} className="text-sm font-semibold text-[var(--primary-cyan)] hover:text-white">{linkLabel} →</Link> : null}</div>;
}

function EmptySection({ title, text }: { title: string; text: string }) {
  return <section className="mx-auto max-w-7xl px-5 py-12 md:px-8"><h2 className="font-display text-2xl font-bold">{title}</h2><p className="mt-2 text-sm text-[var(--text-secondary)]">{text}</p></section>;
}
