/* eslint-disable prettier/prettier, @typescript-eslint/no-explicit-any */

import { createFileRoute, Link } from "@tanstack/react-router";
import { formatarData } from "@/lib/content";
import { normalizarTempoLeitura } from "@/lib/reading-time";
import { getArtigos } from "@/lib/artigos";
import { getNoticias } from "@/lib/noticias";
import { getRadarUpdates } from "@/lib/radar";
import { getInvestigacoes } from "@/lib/investigacoes";
import { getCategoriasComFilhas } from "@/lib/categorias";
import Shuffle from "@/components/Shuffle";
import { RadarHomeSection } from "@/components/radar/RadarHomeSection";
import { ResponsiveSectionImage } from "@/components/ResponsiveSectionImage";
import { InvestigacaoHomeSection } from "@/components/investigacao/InvestigacaoHomeSection";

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
    const [artigos, noticias, radar, investigacoes, categorias] = await Promise.all([
      getArtigos(),
      getNoticias(),
      getRadarUpdates({ data: { limit: 4, offset: 0 } }),
      getInvestigacoes({ data: { limit: 4, offset: 0 } }),
      getCategoriasComFilhas(),
    ]);
    return { artigos, noticias, radar, investigacoes, categorias };
  },
  component: Home,
});

function dataISO(value: unknown) {
  if (!value) return "";
  return value instanceof Date ? value.toISOString().slice(0, 10) : String(value).slice(0, 10);
}

function Home() {
  const { artigos, noticias, radar, investigacoes, categorias } = Route.useLoaderData();
  const destaque = artigos.find((item) => Boolean(item.editoria_destaque)) ?? artigos[0];
  const secundarios = artigos.filter((item) => item.id !== destaque?.id).slice(0, 3);
  const noticiaDestaque = noticias.find((item) => Boolean(item.destaque)) ?? noticias[0];
  const noticiasRecentes = noticias.filter((item) => item.id !== noticiaDestaque?.id).slice(0, 3);
  const artigosDaSecao = artigos.filter((item) => item.id !== destaque?.id).slice(0, 4);
  const recomendados = artigos.filter((item) => Boolean(item.editoria_destaque) && item.id !== destaque?.id).slice(0, 3);

  return (
    <main className="min-h-screen bg-[var(--bg-primary)] text-[var(--text-primary)]">
      <section className="border-b border-[var(--glass-border)] bg-[radial-gradient(ellipse_at_top,rgba(0,212,255,.12),transparent_55%),linear-gradient(180deg,#101a30,#0b1020)]">
        <div className="mx-auto max-w-7xl px-5 pb-5 pt-20 text-center md:px-8 md:pb-7 md:pt-24">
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

      {destaque ? (
        <section aria-label="Artigos em destaque" className="mx-auto max-w-7xl px-5 pb-10 pt-5 md:px-8 md:pb-14 md:pt-7">
          <div className="grid gap-5 lg:grid-cols-[1.55fr_1fr]">
            <Link to="/artigos/$slug" params={{ slug: destaque.slug }} className="group relative min-h-[360px] overflow-hidden rounded-3xl border border-[var(--glass-border)] bg-[var(--bg-card)] md:min-h-[470px]">
              {destaque.imagem_url ? <img src={destaque.imagem_url} alt={destaque.titulo} className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]" /> : <div className="absolute inset-0 bg-[radial-gradient(circle_at_25%_20%,rgba(0,212,255,.25),transparent_50%),linear-gradient(135deg,#15223a,#0b1020)]" />}
              <div className="absolute inset-0 bg-gradient-to-t from-[#080d18] via-[#080d18]/45 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-6 md:p-9">
                <span className="rounded-full border border-cyan-300/30 bg-cyan-300/10 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-cyan-200">{destaque.categoria}</span>
                <h2 className="mt-4 max-w-3xl font-display text-2xl font-bold leading-tight text-white md:text-4xl group-hover:text-cyan-100">{destaque.titulo}</h2>
                <p className="mt-3 max-w-2xl line-clamp-2 text-sm leading-6 text-white/75 md:text-base">{destaque.resumo}</p>
                <div className="mt-4 flex flex-wrap gap-3 text-xs text-white/60"><span>{destaque.autor_nome ?? "Redação DigitalTech"}</span><time dateTime={dataISO(destaque.data_publicacao)}>{formatarData(dataISO(destaque.data_publicacao))}</time>{normalizarTempoLeitura(destaque.tempo_leitura) ? <span>{normalizarTempoLeitura(destaque.tempo_leitura)} de leitura</span> : null}</div>
              </div>
            </Link>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
              {secundarios.map((item) => <ArticleMini key={item.id} item={item} />)}
              {secundarios.length === 0 ? <p className="rounded-2xl border border-[var(--glass-border)] p-5 text-sm text-[var(--text-secondary)]">Novos artigos serão apresentados aqui após a publicação.</p> : null}
            </div>
          </div>
        </section>
      ) : <EmptySection title="Artigos em preparação" text="Os artigos publicados aparecerão nesta área." />}

      <InvestigacaoHomeSection />

      <section className="border-y border-[var(--glass-border)] bg-[var(--bg-secondary)]/40">
        <div className="mx-auto max-w-7xl px-5 py-10 md:px-8 md:py-14">
          <SectionHeading eyebrow="Acompanhe o setor" title="Notícias" href="/noticias" linkLabel="Ver todas as notícias" />
          {noticiaDestaque ? <div className="mt-6 grid gap-5 lg:grid-cols-[1.55fr_1fr]">
            <Link to="/noticias/$slug" params={{ slug: noticiaDestaque.slug }} className="group relative min-h-[320px] overflow-hidden rounded-2xl border border-[var(--glass-border)] bg-[var(--bg-card)] md:min-h-[420px]">
              {noticiaDestaque.cover_image ? <img src={noticiaDestaque.cover_image} alt={noticiaDestaque.titulo} className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]" /> : <div className="absolute inset-0 bg-[linear-gradient(135deg,#13243c,#0b1020)]" />}
              <div className="absolute inset-0 bg-gradient-to-t from-[#080d18] via-[#080d18]/45 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-6 md:p-8"><span className="text-[10px] font-bold uppercase tracking-widest text-cyan-200">{noticiaDestaque.categoria_nome}</span><h3 className="mt-3 font-display text-2xl font-bold leading-tight text-white md:text-3xl">{noticiaDestaque.titulo}</h3><p className="mt-3 line-clamp-2 text-sm text-white/75">{noticiaDestaque.resumo}</p><time className="mt-4 block text-xs text-white/60">{formatarData(dataISO(noticiaDestaque.data_publicacao))}</time></div>
            </Link>
            <div className="grid gap-4 sm:grid-cols-3 lg:grid-cols-1">
              {noticiasRecentes.map((item) => <ArticleMini key={item.id} item={{...item, imagem_url:item.cover_image, categoria:item.categoria_nome, tempo_leitura:null}} href="/noticias/$slug" />)}
              {noticiasRecentes.length === 0 ? <p className="rounded-2xl border border-[var(--glass-border)] p-5 text-sm text-[var(--text-secondary)]">Novas notícias serão apresentadas aqui.</p> : null}
            </div>
          </div> : <p className="mt-6 text-sm text-[var(--text-secondary)]">Nenhuma notícia publicada no momento.</p>}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-8 md:px-8 md:py-10">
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

      <section className="mx-auto max-w-7xl px-5 py-12 md:px-8 md:py-14">
        <SectionHeading eyebrow="Aprofundamento" title="Artigos" href="/artigos" linkLabel="Ver todos os artigos" />
        {artigosDaSecao.length ? <div className="mt-6 grid gap-5 lg:grid-cols-[1.55fr_1fr]">
          <ArticleFeature item={artigosDaSecao[0]} />
          <div className="grid gap-4 sm:grid-cols-3 lg:grid-cols-1">{artigosDaSecao.slice(1,4).map((item)=><ArticleMini key={item.id} item={item}/>)}</div>
        </div> : <p className="mt-6 text-sm text-[var(--text-secondary)]">Ainda não há artigos recentes publicados.</p>}
      </section>

      <div className="border-y border-[var(--glass-border)] bg-[var(--bg-secondary)]/35"><RadarHomeSection result={radar} /></div>
      <section className="mx-auto max-w-7xl px-5 pb-10 md:px-8">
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

      {recomendados.length ? <section className="mx-auto max-w-7xl px-5 pb-12 md:px-8 md:pb-16"><SectionHeading eyebrow="Seleção editorial" title="Leituras recomendadas" href="/artigos" linkLabel="Explorar artigos" /><div className="mt-6 grid gap-4 md:grid-cols-3">{recomendados.map((item) => <ArticleCard key={item.id} item={item} />)}</div></section> : null}

      <section id="editorias" className="mx-auto max-w-7xl px-5 py-12 md:px-8 md:py-16">
        <SectionHeading eyebrow="Explore por assunto" title="Editorias" />
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {categorias.map((category) => <div key={category.id} className="group rounded-2xl border border-[var(--glass-border)] bg-[var(--bg-card)] p-5 transition hover:-translate-y-1 hover:border-[var(--primary-cyan)]/45"><Link to="/categorias/$categoria" params={{ categoria: category.slug }} className="block"><div className="flex items-center justify-between"><h3 className="font-display text-lg font-bold group-hover:text-[var(--primary-cyan)]">{category.nome}</h3><span className="text-xl text-[var(--primary-cyan)]">↗</span></div></Link>{category.filhos?.length ? <div className="mt-4 flex flex-wrap gap-2">{category.filhos.map((child: any) => <Link key={child.slug} to="/categorias/$categoria" params={{ categoria: child.slug }} className="rounded-full bg-white/5 px-2.5 py-1 text-[10px] text-[var(--text-secondary)] hover:bg-cyan-300/10 hover:text-cyan-100">{child.nome}</Link>)}</div> : <p className="mt-3 text-xs text-[var(--text-muted)]">Artigos e notícias desta editoria</p>}</div>)}
        </div>
      </section>
      <section className="mx-auto max-w-7xl px-5 pb-16 md:px-8">
        <SectionHeading eyebrow="Mais do DigitalTech" title="Explore outras áreas" />
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          <Link to="/servicos" className="group rounded-2xl border border-[var(--glass-border)] bg-[var(--bg-card)] p-6 hover:border-[var(--primary-cyan)]/45"><p className="text-[10px] font-bold uppercase tracking-widest text-[var(--secondary-jade)]">Soluções</p><h3 className="mt-3 font-display text-xl font-bold group-hover:text-[var(--primary-cyan)]">Serviços DigitalTech</h3><p className="mt-2 text-sm leading-6 text-[var(--text-secondary)]">Conheça os serviços e soluções digitais disponíveis.</p><span className="mt-5 block text-sm font-semibold text-[var(--primary-cyan)]">Conhecer serviços →</span></Link>
          <Link to="/contato" className="group rounded-2xl border border-[var(--glass-border)] bg-[var(--bg-card)] p-6 hover:border-[var(--primary-cyan)]/45"><p className="text-[10px] font-bold uppercase tracking-widest text-[var(--accent-amber)]">Comunidade</p><h3 className="mt-3 font-display text-xl font-bold group-hover:text-[var(--primary-cyan)]">Fale com a redação</h3><p className="mt-2 text-sm leading-6 text-[var(--text-secondary)]">Envie sugestões de pauta, dúvidas ou propostas de colaboração.</p><span className="mt-5 block text-sm font-semibold text-[var(--primary-cyan)]">Entrar em contato →</span></Link>
        </div>
      </section>
    </main>
  );
}

function SectionHeading({ eyebrow, title, href, linkLabel }: { eyebrow: string; title: string; href?: string; linkLabel?: string }) {
  return <div className="flex flex-wrap items-end justify-between gap-3"><div><p className="text-[10px] font-bold uppercase tracking-[.22em] text-[var(--primary-cyan)]">{eyebrow}</p><h2 className="mt-2 font-display text-2xl font-bold md:text-3xl">{title}</h2></div>{href && linkLabel ? <Link to={href} className="text-sm font-semibold text-[var(--primary-cyan)] hover:text-white">{linkLabel} →</Link> : null}</div>;
}

function ArticleFeature({ item }: { item: any }) {
  return <Link to="/artigos/$slug" params={{slug:item.slug}} className="group relative min-h-[320px] overflow-hidden rounded-2xl border border-[var(--glass-border)] bg-[var(--bg-card)] md:min-h-[420px]">
    {item.imagem_url ? <img src={item.imagem_url} alt={item.imagem_alt || item.titulo} className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"/> : <div className="absolute inset-0 bg-[linear-gradient(135deg,#15223a,#0b1020)]"/>}
    <div className="absolute inset-0 bg-gradient-to-t from-[#080d18] via-[#080d18]/45 to-transparent"/>
    <div className="absolute inset-x-0 bottom-0 p-6 md:p-8"><span className="text-[10px] font-bold uppercase tracking-widest text-cyan-200">{item.categoria}</span><h3 className="mt-3 font-display text-2xl font-bold leading-tight text-white md:text-3xl">{item.titulo}</h3><p className="mt-3 line-clamp-2 text-sm text-white/75">{item.resumo}</p><time className="mt-4 block text-xs text-white/60">{formatarData(dataISO(item.data_publicacao))}</time></div>
  </Link>;
}

function ArticleMini({ item, href = "/artigos/$slug" }: { item: any; href?: string }) {
  return (
    <Link to={href} params={{ slug: item.slug }} className="group flex min-h-[148px] items-stretch gap-0 overflow-hidden rounded-2xl border border-[var(--glass-border)] bg-[var(--bg-card)] transition hover:border-[var(--primary-cyan)]/45">
      <div className="w-[35%] min-w-[112px] max-w-[190px] shrink-0 self-stretch overflow-hidden bg-[var(--bg-secondary)]">
        {item.imagem_url ? <img src={item.imagem_url} alt={item.imagem_alt || item.titulo} loading="lazy" className="h-full min-h-full w-full object-cover transition duration-500 group-hover:scale-105" /> : <div className="h-full min-h-full w-full bg-[radial-gradient(circle_at_30%_20%,rgba(0,212,255,.18),transparent 55%),#101a2c]" />}
      </div>
      <div className="flex min-w-0 flex-1 flex-col justify-between p-4">
        <div className="min-w-0">
          <p className="text-[9px] font-bold uppercase tracking-wider text-[var(--primary-cyan)]">{item.categoria}</p>
          <h3 className="mt-2 line-clamp-2 text-sm font-bold leading-snug group-hover:text-[var(--primary-cyan)]">{item.titulo}</h3>
          {item.resumo ? <p className="mt-1 line-clamp-2 text-xs leading-5 text-[var(--text-secondary)]">{item.resumo}</p> : null}
        </div>
        <div className="mt-3 flex flex-wrap gap-2 text-[10px] text-[var(--text-muted)]">
          <span>{item.autor_nome ?? "Redação DigitalTech"}</span>
          <time dateTime={dataISO(item.data_publicacao)}>{formatarData(dataISO(item.data_publicacao))}</time>
          {normalizarTempoLeitura(item.tempo_leitura) ? <span>{normalizarTempoLeitura(item.tempo_leitura)} de leitura</span> : null}
        </div>
      </div>
    </Link>
  );
}
function ArticleCard({ item }: { item: any }) {
  return (
    <Link to="/artigos/$slug" params={{ slug: item.slug }} className="group flex h-full flex-col overflow-hidden rounded-2xl border border-[var(--glass-border)] bg-[var(--bg-card)] transition duration-300 hover:-translate-y-1 hover:border-[var(--primary-cyan)]/45">
      <div className="aspect-[16/9] overflow-hidden bg-[var(--bg-secondary)]">
        {item.imagem_url ? <img src={item.imagem_url} alt={item.imagem_alt || item.titulo} loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" /> : <div className="h-full w-full bg-[radial-gradient(circle_at_30%_20%,rgba(0,212,255,.18),transparent 55%),#101a2c]" />}
      </div>
      <div className="flex flex-1 flex-col p-5">
        <p className="text-[10px] font-bold uppercase tracking-wider text-[var(--primary-cyan)]">{item.categoria}</p>
        <h3 className="mt-2 font-display text-lg font-bold leading-snug group-hover:text-[var(--primary-cyan)]">{item.titulo}</h3>
        {item.resumo ? <p className="mt-2 text-sm leading-6 text-[var(--text-secondary)]">{item.resumo}</p> : null}
        <div className="mt-auto flex flex-wrap gap-3 pt-5 text-[11px] text-[var(--text-muted)]">
          <span>{item.autor_nome ?? "Redação DigitalTech"}</span>
          <time dateTime={dataISO(item.data_publicacao)}>{formatarData(dataISO(item.data_publicacao))}</time>
          {normalizarTempoLeitura(item.tempo_leitura) ? <span>{normalizarTempoLeitura(item.tempo_leitura)} de leitura</span> : null}
        </div>
      </div>
    </Link>
  );
}

function EmptySection({ title, text }: { title: string; text: string }) {
  return <section className="mx-auto max-w-7xl px-5 py-12 md:px-8"><h2 className="font-display text-2xl font-bold">{title}</h2><p className="mt-2 text-sm text-[var(--text-secondary)]">{text}</p></section>;
}
