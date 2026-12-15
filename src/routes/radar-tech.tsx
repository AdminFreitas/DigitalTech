import { createFileRoute, Link } from "@tanstack/react-router";
import { getRadarUpdates, type RadarEvidence } from "@/lib/radar";

export const Route = createFileRoute("/radar-tech")({
  validateSearch: (search: Record<string, unknown>) => ({
    page: Math.max(1, Number(search.page) || 1),
  }),
  loaderDeps: ({ search }) => ({ page: search.page }),
  loader: ({ deps }) => getRadarUpdates({ data: { page: deps.page } }),
  head: () => ({
    meta: [
      { title: "Radar Tech — DIGITALTECH" },
      {
        name: "description",
        content:
          "Acompanhe sinais, tendências e tecnologias emergentes com evidências e fontes verificáveis.",
      },
      { property: "og:title", content: "Radar Tech — DIGITALTECH" },
      {
        property: "og:description",
        content: "Tendências e tecnologias emergentes acompanhadas pelo Radar Tech.",
      },
      { property: "og:type", content: "website" },
    ],
    links: [{ rel: "canonical", href: "https://digitaltech.digital/radar-tech" }],
  }),
  component: RadarTechPage,
});

const CLASSIFICACOES: Record<string, string> = {
  sinal_emergente: "Sinal emergente",
  tendencia_identificada: "Tendência identificada",
  tendencia_em_crescimento: "Tendência em crescimento",
  tendencia_consolidada: "Tendência consolidada",
  hipotese_em_observacao: "Hipótese em observação",
  evidencia_insuficiente: "Evidência insuficiente",
};

function formatarData(value: string | Date): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Data não disponível";
  return new Intl.DateTimeFormat("pt-BR", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "America/Sao_Paulo",
  }).format(date);
}

function fontesDaAtualizacao(evidencias: RadarEvidence[], fontes: string[]) {
  const daEvidencia = evidencias
    .filter((item) => typeof item.url === "string" && /^https?:\/\//i.test(item.url))
    .map((item) => ({
      url: item.url as string,
      nome: item.fonte || item.titulo || item.url as string,
    }));
  if (daEvidencia.length) return daEvidencia;
  return fontes
    .filter((url) => /^https?:\/\//i.test(url))
    .map((url) => ({ url, nome: url }));
}

function RadarTechPage() {
  const { updates, total, page, pageSize, error } = Route.useLoaderData();
  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  return (
    <div className="min-h-screen bg-[var(--bg-primary)]">
      <main className="mx-auto max-w-6xl px-4 md:px-6 pt-[var(--header-clearance)] pb-24">
        <header className="border-b border-[var(--glass-border)] py-10 md:py-14">
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-[color:var(--primary-cyan)]">
            Tecnologia em um Minuto
          </p>
          <h1 className="mt-3 font-display text-3xl font-bold text-[var(--text-primary)] md:text-5xl">
            Radar Tech
          </h1>
          <p className="mt-4 max-w-3xl text-base leading-relaxed text-[var(--text-secondary)] md:text-lg">
            Sinais, tendências e tecnologias emergentes acompanhados a partir de fontes
            públicas. Cada atualização apresenta sua classificação editorial, evidências
            disponíveis e limitações da análise.
          </p>
          {!error && total > 0 && (
            <p className="mt-4 text-xs text-[var(--text-muted)]">
              {total} atualização{total === 1 ? "" : "ões"} publicada{total === 1 ? "" : "s"}.
              {updates[0] && (
                <> Última atualização: {formatarData(updates[0].data_atualizacao)}.</>
              )}
            </p>
          )}
        </header>

        {error ? (
          <section className="py-20 text-center" role="alert">
            <h2 className="font-display text-xl font-semibold text-[var(--text-primary)]">
              Não foi possível carregar o Radar Tech
            </h2>
            <p className="mt-3 text-sm text-[var(--text-secondary)]">
              A consulta ao serviço de dados falhou. Tente novamente em alguns instantes.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-6 rounded-lg bg-[var(--primary-cyan)] px-5 py-2.5 text-sm font-semibold text-[var(--bg-primary)]"
            >
              Tentar novamente
            </button>
          </section>
        ) : updates.length === 0 ? (
          <section className="py-20 text-center">
            <h2 className="font-display text-xl font-semibold text-[var(--text-primary)]">
              Ainda não há atualizações publicadas
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-[var(--text-secondary)]">
              O Radar Tech está preparado para apresentar as análises assim que houver
              atualizações aprovadas e verificadas disponíveis.
            </p>
          </section>
        ) : (
          <>
            <section className="grid grid-cols-1 gap-5 py-8 md:grid-cols-2" aria-label="Atualizações do Radar Tech">
              {updates.map((update) => {
                const fontes = fontesDaAtualizacao(update.evidencias, update.fontes);
                return (
                  <article
                    key={update.id}
                    className="rounded-2xl border border-[var(--glass-border)] bg-[var(--bg-card)] p-5 md:p-6"
                  >
                    <div className="flex flex-wrap items-center gap-2 text-[10px] font-bold uppercase tracking-wider">
                      <span className="rounded-full border border-[color:var(--primary-cyan)]/30 bg-[color:var(--primary-cyan)]/10 px-2.5 py-1 text-[color:var(--primary-cyan)]">
                        {update.categoria}
                      </span>
                      <span className="rounded-full bg-white/5 px-2.5 py-1 text-[var(--text-secondary)]">
                        {CLASSIFICACOES[update.classificacao] ?? update.classificacao}
                      </span>
                    </div>
                    <h2 className="mt-4 font-display text-xl font-bold leading-snug text-[var(--text-primary)]">
                      {update.title}
                    </h2>
                    <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)]">
                      {update.resumo}
                    </p>
                    {update.descricao && (
                      <div className="mt-4 whitespace-pre-line text-sm leading-relaxed text-[var(--text-secondary)]">
                        {update.descricao}
                      </div>
                    )}
                    {update.justificativa_editorial && (
                      <p className="mt-4 border-l-2 border-[color:var(--primary-cyan)]/50 pl-3 text-xs leading-relaxed text-[var(--text-muted)]">
                        <strong className="text-[var(--text-secondary)]">Por que acompanhar:</strong>{" "}
                        {update.justificativa_editorial}
                      </p>
                    )}
                    {update.limitacoes.length > 0 && (
                      <div className="mt-4 rounded-lg bg-white/[0.03] p-3">
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                          Limitações da análise
                        </p>
                        <ul className="mt-2 list-disc space-y-1 pl-4 text-xs text-[var(--text-secondary)]">
                          {update.limitacoes.map((item, index) => <li key={index}>{item}</li>)}
                        </ul>
                      </div>
                    )}
                    <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--glass-border)] pt-4">
                      <time className="text-xs text-[var(--text-muted)]" dateTime={new Date(update.data_atualizacao).toISOString()}>
                        Atualizado em {formatarData(update.data_atualizacao)}
                      </time>
                      {fontes.length > 0 && (
                        <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs">
                          {fontes.map((fonte, index) => (
                            <a
                              key={fonte.url}
                              href={fonte.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-[color:var(--primary-cyan)] underline underline-offset-2 hover:text-white"
                            >
                              {fonte.nome || `Fonte ${index + 1}`}
                            </a>
                          ))}
                        </div>
                      )}
                    </div>
                  </article>
                );
              })}
            </section>
            {totalPages > 1 && (
              <nav className="flex items-center justify-center gap-4" aria-label="Paginação do Radar Tech">
                {page > 1 ? (
                  <Link
                    to="/radar-tech"
                    search={{ page: page - 1 }}
                    className="rounded-lg border border-[var(--glass-border)] px-4 py-2 text-sm text-[var(--text-secondary)] hover:text-white"
                  >
                    Anterior
                  </Link>
                ) : (
                  <span className="rounded-lg border border-[var(--glass-border)] px-4 py-2 text-sm text-[var(--text-muted)]">
                    Anterior
                  </span>
                )}
                <span className="text-xs text-[var(--text-muted)]">
                  Página {page} de {totalPages}
                </span>
                {page < totalPages ? (
                  <Link
                    to="/radar-tech"
                    search={{ page: page + 1 }}
                    className="rounded-lg border border-[var(--glass-border)] px-4 py-2 text-sm text-[var(--text-secondary)] hover:text-white"
                  >
                    Próxima
                  </Link>
                ) : (
                  <span className="rounded-lg border border-[var(--glass-border)] px-4 py-2 text-sm text-[var(--text-muted)]">
                    Próxima
                  </span>
                )}
              </nav>
            )}
          </>
        )}
      </main>
    </div>
  );
}
