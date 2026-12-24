import { createFileRoute, Link } from "@tanstack/react-router";
import { getInvestigacoes, SUBCATEGORIAS_INVESTIGACAO } from "@/lib/investigacoes";

export const Route = createFileRoute("/investigacao-digital/")({
  validateSearch: (search: Record<string, unknown>) => ({
    pagina: Math.max(1, Math.floor(Number(search.pagina) || 1)),
  }),
  loaderDeps: ({ search }) => ({ pagina: search.pagina }),
  loader: async ({ deps }) => {
    const rows = await getInvestigacoes({
      data: { limit: 13, offset: (deps.pagina - 1) * 12 },
    });

    return {
      items: rows.slice(0, 12),
      hasMore: rows.length > 12,
      pagina: deps.pagina,
    };
  },
  head: () => ({
    meta: [
      { title: "Investigação Digital — DIGITALTECH" },
      {
        name: "description",
        content:
          "Investigações, descobertas e análises aprofundadas sobre os bastidores da tecnologia e do mundo digital.",
      },
      { property: "og:title", content: "Investigação Digital — DIGITALTECH" },
      { property: "og:type", content: "website" },
    ],
    links: [
      {
        rel: "canonical",
        href: "https://www.digitaltech.digital/investigacao-digital",
      },
    ],
  }),
  component: Page,
});

function Page() {
  const { items, hasMore, pagina } = Route.useLoaderData();
  const featured = items.find((item) => item.editoria_destaque);
  const others = items.filter((item) => item.id !== featured?.id);

  return (
    <main className="min-h-screen bg-[var(--bg-primary)] px-6 pb-24 pt-28 text-[var(--text-primary)]">
      <div className="mx-auto max-w-6xl">
        <header className="rounded-3xl border border-[#8b7cff]/30 bg-[radial-gradient(ellipse_at_top_right,rgba(139,124,255,.18),transparent_55%),linear-gradient(135deg,#10172b,#0b1020)] p-7 md:p-12">
          <p className="text-xs font-bold uppercase tracking-[.24em] text-[#a99cff]">
            Dossiês · Evidências · Análise
          </p>
          <h1 className="mt-4 font-display text-3xl font-bold md:text-5xl">Investigação Digital</h1>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[var(--text-secondary)] md:text-base">
            Investigações, descobertas e análises aprofundadas sobre os bastidores da tecnologia e
            do mundo digital.
          </p>
          <nav aria-label="Subcategorias" className="mt-7 flex flex-wrap gap-2">
            {SUBCATEGORIAS_INVESTIGACAO.map((category) => (
              <Link
                key={category.slug}
                to="/investigacao-digital/$slug"
                params={{ slug: category.slug }}
                search={{ pagina: 1 }}
                className="rounded-full border border-white/15 bg-white/5 px-3 py-2 text-xs text-white/85 hover:border-[#a99cff]"
              >
                {category.nome}
              </Link>
            ))}
          </nav>
        </header>

        {items.length === 0 ? (
          <div className="mt-10 rounded-2xl border border-[var(--glass-border)] p-8 text-center">
            <h2 className="font-semibold">Novas investigações em preparação</h2>
            <p className="mt-2 text-sm text-[var(--text-secondary)]">
              Esta editoria exibirá somente conteúdos validados e publicados pelo agente.
            </p>
          </div>
        ) : (
          <>
            {featured && (
              <section className="mt-12">
                <p className="text-xs font-semibold uppercase tracking-[.2em] text-[#a99cff]">
                  Investigação em destaque
                </p>
                <Link
                  to="/investigacao-digital/$slug"
                  params={{ slug: featured.slug }}
                  search={{ pagina: 1 }}
                  className="group mt-4 grid overflow-hidden rounded-2xl border border-[var(--glass-border)] bg-[var(--bg-card)] md:grid-cols-2"
                >
                  {featured.imagem_url ? (
                    <img
                      src={featured.imagem_url}
                      alt={featured.imagem_alt || featured.titulo}
                      className="h-full min-h-64 w-full object-cover"
                    />
                  ) : (
                    <div className="min-h-64 bg-[radial-gradient(circle_at_30%_30%,rgba(139,124,255,.3),transparent_60%),#111a30]" />
                  )}
                  <div className="p-6 md:p-9">
                    <span className="text-xs font-semibold uppercase text-[#a99cff]">
                      {featured.subcategoria}
                    </span>
                    <h2 className="mt-3 font-display text-2xl font-bold group-hover:text-[#b7adff] md:text-3xl">
                      {featured.titulo}
                    </h2>
                    <p className="mt-4 text-sm text-[var(--text-secondary)]">{featured.resumo}</p>
                    <time className="mt-6 block text-xs text-[var(--text-muted)]">
                      {new Date(featured.data_publicacao).toLocaleDateString("pt-BR")}
                    </time>
                  </div>
                </Link>
              </section>
            )}

            <section className="mt-12">
              <h2 className="font-display text-2xl font-bold">Últimas investigações</h2>
              <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {others.map((item) => (
                  <Link
                    key={item.id}
                    to="/investigacao-digital/$slug"
                    params={{ slug: item.slug }}
                    search={{ pagina: 1 }}
                    className="group overflow-hidden rounded-2xl border border-[var(--glass-border)] bg-[var(--bg-card)] hover:border-[#8b7cff]/60"
                  >
                    {item.imagem_url && (
                      <img
                        src={item.imagem_url}
                        alt={item.imagem_alt || item.titulo}
                        loading="lazy"
                        className="aspect-video w-full object-cover"
                      />
                    )}
                    <div className="p-5">
                      <p className="text-[10px] font-bold uppercase text-[#a99cff]">
                        {item.subcategoria}
                      </p>
                      <h3 className="mt-2 font-semibold group-hover:text-[#b7adff]">
                        {item.titulo}
                      </h3>
                      <p className="mt-2 line-clamp-3 text-sm text-[var(--text-secondary)]">
                        {item.resumo}
                      </p>
                      <time className="mt-4 block text-xs text-[var(--text-muted)]">
                        {new Date(item.data_publicacao).toLocaleDateString("pt-BR")}
                      </time>
                    </div>
                  </Link>
                ))}
              </div>
            </section>

            <nav
              aria-label="Paginação das investigações"
              className="mt-10 flex items-center justify-between"
            >
              {pagina > 1 ? (
                <Link
                  to="/investigacao-digital"
                  search={{ pagina: pagina - 1 }}
                  className="rounded-lg border border-[var(--glass-border)] px-4 py-2 text-sm"
                >
                  ← Anterior
                </Link>
              ) : (
                <span />
              )}
              {hasMore && (
                <Link
                  to="/investigacao-digital"
                  search={{ pagina: pagina + 1 }}
                  className="rounded-lg border border-[var(--glass-border)] px-4 py-2 text-sm"
                >
                  Próxima →
                </Link>
              )}
            </nav>
          </>
        )}
      </div>
    </main>
  );
}
