/* eslint-disable prettier/prettier */

import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { getInvestigacoes, SUBCATEGORIAS_INVESTIGACAO } from "@/lib/investigacoes";
import { EditorialHighlights } from "@/components/editorial/EditorialHighlights";
import { EditorialSearch } from "@/components/editorial/EditorialSearch";
import { InvestigacaoHomeSection } from "@/components/investigacao/InvestigacaoHomeSection";

export const Route = createFileRoute("/investigacao-digital/")({
  validateSearch: (search: Record<string, unknown>) => {
    const pagina = Math.max(1, Math.floor(Number(search.pagina) || 1));
    const busca = typeof search.busca === "string" ? search.busca.trim().slice(0, 100) : "";
    return { pagina, ...(busca ? { busca } : {}) };
  },
  loaderDeps: ({ search }) => ({ pagina: search.pagina, busca: search.busca ?? "" }),
  loader: async ({ deps }) => {
    const rows = await getInvestigacoes({
      data: { limit: 13, offset: (deps.pagina - 1) * 12, query: deps.busca },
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
      {
        property: "og:image",
        content: "https://www.digitaltech.digital/images/covers/investigacao-digital-cadeado-circuitos.webp",
      },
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
  const { busca: buscaParam = "" } = Route.useSearch();
  const navigate = useNavigate({ from: "/investigacao-digital/" });
  const [busca, setBusca] = useState(buscaParam);
  const featured = items.find((item) => item.editoria_destaque) ?? items[0] ?? null;
  const others = items.filter((item) => item.id !== featured?.id);
  const secundarias = others.slice(0, 2);
  const demais = others.slice(2);

  useEffect(() => setBusca(buscaParam), [buscaParam]);
  useEffect(() => {
    const termo = busca.trim();
    if (termo === buscaParam) return;
    const timer = window.setTimeout(() => {
      void navigate({
        search: (previous) => ({ ...previous, busca: termo || undefined, pagina: 1 }),
      });
    }, 350);
    return () => window.clearTimeout(timer);
  }, [busca, buscaParam, navigate]);

  return (
    <main className="min-h-screen bg-[var(--bg-primary)] pb-24 text-[var(--text-primary)]">
      <div className="mx-auto max-w-6xl">
        <EditorialHighlights
          label="Investigações em destaque"
          featured={featured ? {
            href: `/investigacao-digital/${featured.slug}`,
            search: { pagina: 1 },
            title: featured.titulo,
            category: featured.subcategoria || "Investigação Digital",
            image: featured.imagem_url || "/images/covers/investigacao-digital-cadeado-circuitos.webp",
            imageAlt: featured.imagem_alt,
            summary: featured.resumo,
            meta: `Publicado em ${new Date(featured.data_publicacao).toLocaleDateString("pt-BR")}`,
          } : null}
          secondary={secundarias.map((item) => ({
            href: `/investigacao-digital/${item.slug}`,
            search: { pagina: 1 },
            title: item.titulo,
            category: item.subcategoria,
            image: item.imagem_url || "/images/covers/investigacao-digital-cadeado-circuitos.webp",
            imageAlt: item.imagem_alt,
            summary: item.resumo,
            meta: new Date(item.data_publicacao).toLocaleDateString("pt-BR"),
          }))}
        />

        <InvestigacaoHomeSection />

        <header className="mx-auto max-w-6xl px-6 pb-8 pt-8">
          <p className="text-[10px] font-bold uppercase tracking-[.24em] text-[var(--primary-cyan)]">
            Dossiês · Evidências · Análise
          </p>
          <h1 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-white md:text-5xl">
            Investigação Digital
          </h1>
          <p className="mt-4 max-w-3xl text-sm leading-relaxed text-[var(--text-secondary)] md:text-base">
            Investigações, descobertas e análises aprofundadas sobre os bastidores da tecnologia e
            do mundo digital. Informação sob análise. Nada de conclusões sem evidências.
          </p>
          <div className="mt-6 max-w-2xl">
            <EditorialSearch
              value={busca}
              onChange={setBusca}
              placeholder="Buscar por investigação, evidência ou subcategoria..."
              label="Pesquisar investigações"
            />
          </div>
          <nav aria-label="Subcategorias de investigação" className="mt-5 flex flex-wrap gap-2">
            {SUBCATEGORIAS_INVESTIGACAO.map((category) => (
              <Link
                key={category.slug}
                to="/investigacao-digital/$slug"
                params={{ slug: category.slug }}
                search={{ pagina: 1 }}
                className="rounded-full border border-[var(--glass-border)] px-3 py-1.5 text-xs text-[var(--text-secondary)] transition hover:border-[var(--primary-cyan)]/50 hover:text-white"
              >
                {category.nome}
              </Link>
            ))}
          </nav>
        </header>

        {items.length === 0 ? (
          <div className="mx-6 mt-2 rounded-2xl border border-[#7f1d1d]/40 bg-[#180d11] p-8 text-center">
            <h2 className="font-semibold text-white">
              {buscaParam ? "Nenhuma investigação encontrada" : "Novas investigações em preparação"}
            </h2>
            <p className="mt-2 text-sm text-[var(--text-secondary)]">
              {buscaParam
                ? "Tente outro termo de pesquisa."
                : "Esta editoria exibirá somente conteúdos validados e publicados pelo agente."}
            </p>
          </div>
        ) : (
          <>
            <section className="mx-6 mt-12">
              <div className="mb-5 flex items-center gap-3">
                <h2 className="font-display text-2xl font-bold text-white">Últimas investigações</h2>
                <span className="h-px flex-1 bg-gradient-to-r from-[#7f1d1d]/70 to-transparent" />
              </div>
              {demais.length === 0 ? (
                <p className="py-10 text-sm text-[var(--text-secondary)]">
                  Não há outras investigações além dos destaques.
                </p>
              ) : (
                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {demais.map((item) => (
                    <Link
                      key={item.id}
                      to="/investigacao-digital/$slug"
                      params={{ slug: item.slug }}
                      search={{ pagina: 1 }}
                      className="group overflow-hidden rounded-2xl border border-[#6b202b]/45 bg-[#120d11] transition hover:-translate-y-1 hover:border-[#ef4444]/65 hover:shadow-[0_14px_36px_rgba(127,29,29,.14)]"
                    >
                      {item.imagem_url ? (
                        <img
                          src={item.imagem_url}
                          alt={item.imagem_alt || item.titulo}
                          loading="lazy"
                          className="aspect-video w-full object-cover"
                        />
                      ) : (
                        <img
                          src="/images/covers/investigacao-digital-cadeado-circuitos.webp"
                          srcSet="/images/covers/investigacao-digital-cadeado-circuitos-mobile.webp 720w, /images/covers/investigacao-digital-cadeado-circuitos.webp 1672w"
                          sizes="(max-width: 768px) 100vw, 1200px"
                          alt=""
                          aria-hidden="true"
                          loading="lazy"
                          className="aspect-video w-full object-cover"
                        />
                      )}
                      <div className="p-5">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-[#fbbf24]">
                          {item.subcategoria}
                        </p>
                        <h3 className="mt-2 font-semibold text-white group-hover:text-[#fca5a5]">
                          {item.titulo}
                        </h3>
                        <p className="mt-2 line-clamp-3 text-sm text-white/60">{item.resumo}</p>
                        <time className="mt-4 block text-xs text-white/40">
                          {new Date(item.data_publicacao).toLocaleDateString("pt-BR")}
                        </time>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </section>

            <nav
              aria-label="Paginação das investigações"
              className="mx-6 mt-10 flex items-center justify-between"
            >
              {pagina > 1 ? (
                <Link
                  to="/investigacao-digital"
                  search={{ pagina: pagina - 1, busca: buscaParam || undefined }}
                  className="rounded-lg border border-[#7f1d1d]/50 px-4 py-2 text-sm text-white/80 hover:border-[#ef4444]"
                >
                  ← Anterior
                </Link>
              ) : (
                <span />
              )}
              {hasMore && (
                <Link
                  to="/investigacao-digital"
                  search={{ pagina: pagina + 1, busca: buscaParam || undefined }}
                  className="rounded-lg border border-[#7f1d1d]/50 px-4 py-2 text-sm text-white/80 hover:border-[#ef4444]"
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
