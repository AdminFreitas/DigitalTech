import { createFileRoute } from "@tanstack/react-router";
import { getRadarUpdates } from "@/lib/radar";
import { RadarCard } from "@/components/radar/RadarCard";
import type { RadarUpdateSummary } from "@/types/radar";
import {
  formatarDataRadar,
  isoDateTimeRadar,
  rotuloClassificacao,
  urlImagemSegura,
} from "@/lib/radar-format";

const PAGE_SIZE = 12;

export const Route = createFileRoute("/radar-tech/")({
  validateSearch: (search: Record<string, unknown>) => {
    const pagina = Math.max(1, Math.floor(Number(search.pagina) || 1));
    return pagina > 1 ? { pagina } : {};
  },
  loaderDeps: ({ search }) => ({ pagina: search.pagina ?? 1 }),
  loader: async ({ deps }) =>
    getRadarUpdates({ data: { limit: PAGE_SIZE, offset: (deps.pagina - 1) * PAGE_SIZE } }),
  pendingComponent: () => (
    <main className="mx-auto min-h-screen max-w-6xl px-6 pt-[var(--header-clearance)]">
      <p className="text-sm text-[var(--text-secondary)]">Carregando Radar Tech...</p>
    </main>
  ),
  head: () => ({
    meta: [
      { title: "Radar Tech — Tendências de tecnologia | DIGITALTECH" },
      {
        name: "description",
        content:
          "Tendências e sinais de tecnologia identificados a partir de fontes públicas e analisados pelo Radar Tech.",
      },
      { property: "og:type", content: "website" },
      { property: "og:title", content: "Radar Tech — DIGITALTECH" },
      {
        property: "og:description",
        content: "Acompanhe tendências e sinais relevantes do universo da tecnologia.",
      },
      { name: "robots", content: "index,follow" },
    ],
    links: [{ rel: "canonical", href: "https://www.digitaltech.digital/radar-tech" }],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          name: "Radar Tech",
          description: "Tendências e sinais de tecnologia analisados a partir de fontes públicas.",
          url: "https://www.digitaltech.digital/radar-tech",
          inLanguage: "pt-BR",
        }),
      },
    ],
  }),
  component: RadarTechPage,
});

function RadarTechPage() {
  const result = Route.useLoaderData();
  const { pagina = 1 } = Route.useSearch();
  const principal = result.ok ? result.items[0] : undefined;
  const secundarias = result.ok ? result.items.slice(1, 4) : [];
  const demais = result.ok ? result.items.slice(4) : [];

  return (
    <main className="min-h-screen bg-[var(--bg-primary)]">
      {result.ok && principal && (
        <section
          aria-label="Radar Tech em destaque"
          className="mx-auto max-w-6xl px-6 pb-8 pt-[var(--header-clearance)]"
        >
          <div className="grid gap-4 lg:grid-cols-3">
            <RadarFeature item={principal} />
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-1 lg:gap-4">
              {secundarias.map((item, index) => (
                <RadarMini key={item.id} item={item} hiddenOnMobile={index === 2} />
              ))}
            </div>
          </div>
        </section>
      )}

      <section className={`mx-auto max-w-6xl px-6 pb-8 ${result.ok && principal ? "pt-8" : "pt-[var(--header-clearance)]"}`}>
        <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[color:var(--primary-cyan)]">
          Tecnologia em um Minuto
        </p>
        <h1 className="mt-3 font-display text-3xl font-bold text-[var(--text-primary)] md:text-5xl">
          Radar Tech
        </h1>
        <p className="mt-4 max-w-3xl text-base leading-relaxed text-[var(--text-secondary)]">
          Tendências e assuntos relevantes do universo da tecnologia, identificados a partir de
          fontes públicas e apresentados com contexto, evidências e classificação editorial.
        </p>
        <p className="mt-4 text-xs text-[var(--text-muted)]">
          As atualizações são exibidas após validação editorial automatizada. Consulte as fontes de
          cada análise.
        </p>
        {principal && (
          <p className="mt-2 text-xs text-[var(--text-muted)]">
            Última atualização: {formatarDataRadar(principal.data_atualizacao)}
          </p>
        )}
      </section>

      <section className="mx-auto max-w-6xl px-6 pb-24">
        {!result.ok ? (
          <div
            role="alert"
            className="rounded-2xl border border-amber-400/30 bg-amber-400/5 p-6 text-sm text-[var(--text-secondary)]"
          >
            O Radar Tech está temporariamente indisponível. Tente novamente mais tarde.
          </div>
        ) : !principal ? (
          <div className="rounded-2xl border border-[var(--glass-border)] bg-[var(--bg-card)] p-8 text-center">
            <h2 className="font-display text-xl font-semibold text-[var(--text-primary)]">
              Nenhuma atualização disponível
            </h2>
            <p className="mt-2 text-sm text-[var(--text-secondary)]">
              Ainda não há atualizações aprovadas para publicação. Volte em breve.
            </p>
          </div>
        ) : (
          <>
            {demais.length > 0 && (
              <section className="pt-10">
                <div className="mb-5 flex items-end justify-between">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[.2em] text-[var(--primary-cyan)]">
                      Mais descobertas
                    </p>
                    <h2 className="mt-2 font-display text-2xl font-bold text-[var(--text-primary)]">
                      Outras atualizações
                    </h2>
                  </div>
                  <span className="text-xs text-[var(--text-muted)]">{demais.length} sinais</span>
                </div>
                <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                  {demais.map((item) => (
                    <RadarCard key={item.id} item={item} />
                  ))}
                </div>
              </section>
            )}

            <nav
              aria-label="Paginação do Radar Tech"
              className="mt-10 flex items-center justify-between"
            >
              {pagina > 1 ? (
                <a
                  href={pagina === 2 ? "/radar-tech" : "/radar-tech?pagina=" + (pagina - 1)}
                  className="rounded-full border border-[var(--glass-border)] px-4 py-2 text-sm text-[var(--text-secondary)] hover:border-[color:var(--primary-cyan)]"
                >
                  ← Anterior
                </a>
              ) : (
                <span />
              )}
              {result.hasMore ? (
                <a
                  href={"/radar-tech?pagina=" + (pagina + 1)}
                  className="rounded-full border border-[var(--glass-border)] px-4 py-2 text-sm text-[var(--text-secondary)] hover:border-[color:var(--primary-cyan)]"
                >
                  Próxima →
                </a>
              ) : (
                <span />
              )}
            </nav>
          </>
        )}
      </section>
    </main>
  );
}

function RadarFeature({ item }: { item: NonNullable<Awaited<ReturnType<typeof getRadarUpdates>>["items"]>[number] }) {
  const imagem = urlImagemSegura(item.imagem_url);
  return (
    <a
      href={"/radar-tech/" + item.id}
      className="group relative block min-h-[310px] overflow-hidden rounded-2xl border border-[var(--glass-border)] bg-[var(--bg-card)] lg:col-span-2 lg:min-h-[440px]"
    >
      {imagem ? (
        <img
          src={imagem}
          alt={item.imagem_alt || item.title}
          className="absolute inset-0 h-full w-full object-cover opacity-75 transition duration-500 group-hover:scale-105 group-hover:opacity-90"
          loading="eager"
        />
      ) : (
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_25%_25%,rgba(0,212,255,.24),transparent_55%),#101a2c]" />
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-[var(--bg-primary)] via-[var(--bg-primary)]/55 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 p-5 md:p-7">
        <span className="mb-2 inline-block rounded-full border border-[color:var(--primary-cyan)]/30 bg-[color:var(--primary-cyan)]/10 px-2 py-1 text-[10px] font-bold uppercase tracking-widest text-[var(--primary-cyan)]">
          {item.categoria || "Radar Tech"} · {rotuloClassificacao(item.classificacao)}
        </span>
        <h2 className="line-clamp-3 font-display text-xl font-bold leading-snug text-white transition-colors group-hover:text-[var(--primary-cyan)] md:text-3xl">
          {item.title}
        </h2>
        <p className="mt-2 line-clamp-2 max-w-2xl text-sm leading-6 text-white/80">{item.resumo}</p>
        <time dateTime={isoDateTimeRadar(item.data_atualizacao)} className="mt-3 block text-xs text-white/65">
          Atualizado em {formatarDataRadar(item.data_atualizacao)}
        </time>
      </div>
    </a>
  );
}

function RadarMini({
  item,
  hiddenOnMobile = false,
}: {
  item: NonNullable<Awaited<ReturnType<typeof getRadarUpdates>>["items"]>[number];
  hiddenOnMobile?: boolean;
}) {
  const imagem = urlImagemSegura(item.imagem_url);
  return (
    <a
      href={"/radar-tech/" + item.id}
      className={`group relative block min-h-[145px] overflow-hidden rounded-xl border border-[var(--glass-border)] bg-[var(--bg-card)] lg:min-h-0 lg:flex-1 ${hiddenOnMobile ? "hidden lg:block" : ""}`}
    >
      {imagem ? (
        <img
          src={imagem}
          alt={item.imagem_alt || item.title}
          loading="lazy"
          className="absolute inset-0 h-full w-full object-cover opacity-65 transition duration-500 group-hover:scale-105 group-hover:opacity-85"
        />
      ) : (
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(0,212,255,.2),transparent_55%),#101a2c]" />
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-[var(--bg-primary)] via-[var(--bg-primary)]/45 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 p-3">
        <span className="mb-1 inline-block rounded bg-[var(--bg-primary)]/55 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-[var(--secondary-jade)]">
          {item.categoria || "Radar Tech"}
        </span>
        <h3 className="line-clamp-2 text-xs font-semibold leading-snug text-white transition-colors group-hover:text-[var(--primary-cyan)] md:text-sm">
          {item.title}
        </h3>
        <time dateTime={isoDateTimeRadar(item.data_atualizacao)} className="mt-1 block text-[10px] text-white/65">
          {formatarDataRadar(item.data_atualizacao)}
        </time>
      </div>
    </a>
  );
}
