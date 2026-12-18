import { createFileRoute } from "@tanstack/react-router";
import { getRadarUpdates } from "@/lib/radar";
import { RadarCard } from "@/components/radar/RadarCard";
import { formatarDataRadar } from "@/lib/radar-format";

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

  return (
    <main className="min-h-screen bg-[var(--bg-primary)]">
      <section className="mx-auto max-w-6xl px-6 pb-12 pt-[var(--header-clearance)]">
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
        {result.ok && result.items[0] && (
          <p className="mt-2 text-xs text-[var(--text-muted)]">
            Última atualização: {formatarDataRadar(result.items[0].data_atualizacao)}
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
        ) : result.items.length === 0 ? (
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
            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {result.items.map((item) => (
                <RadarCard key={item.id} item={item} />
              ))}
            </div>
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
