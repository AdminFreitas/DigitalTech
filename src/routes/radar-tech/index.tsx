import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { getRadarUpdates } from "@/lib/radar";
import { RadarCard } from "@/components/radar/RadarCard";
import { EditorialHighlights } from "@/components/editorial/EditorialHighlights";
import { EditorialSearch } from "@/components/editorial/EditorialSearch";
import { formatarDataRadar, rotuloClassificacao, urlImagemSegura } from "@/lib/radar-format";

const PAGE_SIZE = 12;

export const Route = createFileRoute("/radar-tech/")({
  validateSearch: (search: Record<string, unknown>) => {
    const pagina = Math.max(1, Math.floor(Number(search.pagina) || 1));
    const busca = typeof search.busca === "string" ? search.busca.trim().slice(0, 100) : "";
    return { ...(pagina > 1 ? { pagina } : {}), ...(busca ? { busca } : {}) };
  },
  loaderDeps: ({ search }) => ({ pagina: search.pagina ?? 1, busca: search.busca ?? "" }),
  loader: async ({ deps }) =>
    getRadarUpdates({
      data: { limit: PAGE_SIZE, offset: (deps.pagina - 1) * PAGE_SIZE, query: deps.busca },
    }),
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
  const { pagina = 1, busca: buscaParam = "" } = Route.useSearch();
  const navigate = useNavigate({ from: "/radar-tech/" });
  const [busca, setBusca] = useState(buscaParam);

  useEffect(() => setBusca(buscaParam), [buscaParam]);
  useEffect(() => {
    const termo = busca.trim();
    if (termo === buscaParam) return;
    const timer = window.setTimeout(() => {
      void navigate({
        search: (previous) => ({ ...previous, busca: termo || undefined, pagina: undefined }),
      });
    }, 350);
    return () => window.clearTimeout(timer);
  }, [busca, buscaParam, navigate]);
  const principal = result.ok ? result.items[0] : undefined;
  const secundarias = result.ok ? result.items.slice(1, 4) : [];
  const demais = result.ok ? result.items.slice(4) : [];

  return (
    <main className="min-h-screen bg-[var(--bg-primary)]">
      {result.ok && principal && (
        <EditorialHighlights
          label="Radar Tech em destaque"
          featured={{
            href: `/radar-tech/${principal.id}`,
            title: principal.title,
            category: principal.categoria || "Radar Tech",
            image: urlImagemSegura(principal.imagem_url),
            summary: principal.resumo,
            meta: `Atualizado em ${formatarDataRadar(principal.data_atualizacao)} · ${rotuloClassificacao(principal.classificacao)}`,
          }}
          secondary={secundarias.map((item) => ({
            href: `/radar-tech/${item.id}`,
            title: item.title,
            category: item.categoria || "Radar Tech",
            image: urlImagemSegura(item.imagem_url),
            summary: item.resumo,
            meta: formatarDataRadar(item.data_atualizacao),
          }))}
        />
      )}

      <section
        className={`mx-auto max-w-6xl px-6 pb-8 ${result.ok && principal ? "pt-8" : "pt-[var(--header-clearance)]"}`}
      >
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
        <div className="mt-6 max-w-2xl">
          <EditorialSearch
            value={busca}
            onChange={setBusca}
            placeholder="Buscar por tendência, tema ou categoria..."
            label="Pesquisar no Radar Tech"
          />
        </div>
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
                  href={
                    pagina === 2
                      ? buscaParam
                        ? "/radar-tech?busca=" + encodeURIComponent(buscaParam)
                        : "/radar-tech"
                      : "/radar-tech?pagina=" +
                        (pagina - 1) +
                        (buscaParam ? "&busca=" + encodeURIComponent(buscaParam) : "")
                  }
                  className="rounded-full border border-[var(--glass-border)] px-4 py-2 text-sm text-[var(--text-secondary)] hover:border-[color:var(--primary-cyan)]"
                >
                  ← Anterior
                </a>
              ) : (
                <span />
              )}
              {result.hasMore ? (
                <a
                  href={
                    "/radar-tech?pagina=" +
                    (pagina + 1) +
                    (buscaParam ? "&busca=" + encodeURIComponent(buscaParam) : "")
                  }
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
