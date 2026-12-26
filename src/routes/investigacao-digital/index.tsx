/* eslint-disable prettier/prettier, @typescript-eslint/no-explicit-any */

import { createFileRoute, Link } from "@tanstack/react-router";
import { getInvestigacoes, SUBCATEGORIAS_INVESTIGACAO } from "@/lib/investigacoes";
import { ResponsiveSectionImage } from "@/components/ResponsiveSectionImage";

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
  const featured = items.find((item) => item.editoria_destaque) ?? items[0] ?? null;
  const others = items.filter((item) => item.id !== featured?.id);

  return (
    <main className="min-h-screen bg-[var(--bg-primary)] px-6 pb-24 pt-28 text-[var(--text-primary)]">
      <div className="mx-auto max-w-6xl">
        <header className="relative isolate overflow-hidden rounded-3xl border border-[#7f1d1d]/80 bg-[#10090c] shadow-[0_24px_80px_rgba(127,29,29,.16)]">
          <ResponsiveSectionImage alt="Cadeado digital iluminado por circuitos vermelhos" desktopSrc="/images/sections/investigacao-digital-desktop.jpg" mobileSrc="/images/sections/investigacao-digital-mobile.jpg" width={1600} height={900} mobileWidth={900} mobileHeight={1200} loading="eager" fetchPriority="high" className="absolute inset-0 -z-20 h-full w-full object-cover opacity-80" />
          <div className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgba(8,8,12,.98)_0%,rgba(12,8,12,.88)_44%,rgba(15,7,10,.35)_100%)]" />
          <div className="relative max-w-3xl px-7 pt-7 pb-5 md:px-12 md:pt-12 md:pb-8">
            <div className="inline-flex items-center gap-2 rounded-md border border-[#ef4444]/50 bg-[#450a0a]/75 px-3 py-1.5 text-[10px] font-black uppercase tracking-[.22em] text-[#fca5a5]">
              <span className="h-2 w-2 animate-pulse rounded-full bg-[#ef4444]" />
              Área de investigação
            </div>
            <p className="mt-6 text-xs font-bold uppercase tracking-[.24em] text-[#fbbf24]">
              Dossiês · Evidências · Análise
            </p>
            <h1 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-white md:text-5xl">
              Investigação Digital
            </h1>
            <p className="mt-4 max-w-xl text-sm leading-relaxed text-white/75 md:text-base">
              Investigações, descobertas e análises aprofundadas sobre os bastidores da tecnologia
              e do mundo digital. Informação sob análise. Nada de conclusões sem evidências.
            </p>
            <nav aria-label="Subcategorias de investigação" className="mt-4 flex flex-wrap gap-2">
              {SUBCATEGORIAS_INVESTIGACAO.map((category) => (
                <Link
                  key={category.slug}
                  to="/investigacao-digital/$slug"
                  params={{ slug: category.slug }}
                  search={{ pagina: 1 }}
                  className="rounded-md border border-[#fbbf24]/30 bg-black/45 px-3 py-2 text-xs font-semibold text-[#fde68a] transition hover:border-[#fbbf24] hover:bg-[#7f1d1d]/50 hover:text-white"
                >
                  {category.nome}
                </Link>
              ))}
            </nav>
          </div>
        </header>

        {items.length === 0 ? (
          <div className="mt-10 rounded-2xl border border-[#7f1d1d]/40 bg-[#180d11] p-8 text-center">
            <h2 className="font-semibold text-white">Novas investigações em preparação</h2>
            <p className="mt-2 text-sm text-[var(--text-secondary)]">
              Esta editoria exibirá somente conteúdos validados e publicados pelo agente.
            </p>
          </div>
        ) : (
          <>
            {featured && (
              <section className="mt-2">
                <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[.2em] text-[#f87171]">
                  <span className="h-2 w-2 rounded-full bg-[#ef4444]" />
                  Investigação em destaque
                </p>
                <Link
                  to="/investigacao-digital/$slug"
                  params={{ slug: featured.slug }}
                  search={{ pagina: 1 }}
                  className="group mt-2 grid min-h-[250px] overflow-hidden rounded-2xl border border-[#7f1d1d]/55 bg-[#120d11] transition hover:border-[#ef4444]/70 md:min-h-[270px] md:grid-cols-[0.35fr_0.65fr]"
                >
                  {featured.imagem_url ? (
                    <img
                      src={featured.imagem_url}
                      alt={featured.imagem_alt || featured.titulo}
                      className="aspect-video w-full object-cover md:aspect-auto md:h-full md:min-h-[270px]"
                    />
                  ) : (
                    <img
                      src="/images/covers/investigacao-digital-cadeado-circuitos.webp"
            srcSet="/images/covers/investigacao-digital-cadeado-circuitos-mobile.webp 720w, /images/covers/investigacao-digital-cadeado-circuitos.webp 1672w"
            sizes="(max-width: 768px) 100vw, 1200px"
                      alt=""
                      aria-hidden="true"
                      className="aspect-video w-full object-cover md:aspect-auto md:h-full md:min-h-[270px]"
                    />
                  )}
                  <div className="flex flex-col justify-center p-5 md:p-7">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#fbbf24]">
                      {featured.subcategoria}
                    </span>
                    <h2 className="mt-3 font-display text-2xl font-bold text-white group-hover:text-[#fca5a5] md:text-3xl">
                      {featured.titulo}
                    </h2>
                    <p className="mt-4 text-sm text-white/65">{featured.resumo}</p>
                    <time className="mt-6 block text-xs text-white/40">
                      {new Date(featured.data_publicacao).toLocaleDateString("pt-BR")}
                    </time>
                    <span className="mt-6 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#f87171]">
                      Abrir dossiê <span aria-hidden="true">→</span>
                    </span>
                  </div>
                </Link>
              </section>
            )}

            <section className="mt-12">
              <div className="mb-5 flex items-center gap-3">
                <h2 className="font-display text-2xl font-bold text-white">Últimas investigações</h2>
                <span className="h-px flex-1 bg-gradient-to-r from-[#7f1d1d]/70 to-transparent" />
              </div>
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {others.map((item) => (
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
            </section>

            <nav
              aria-label="Paginação das investigações"
              className="mt-10 flex items-center justify-between"
            >
              {pagina > 1 ? (
                <Link
                  to="/investigacao-digital"
                  search={{ pagina: pagina - 1 }}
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
                  search={{ pagina: pagina + 1 }}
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
