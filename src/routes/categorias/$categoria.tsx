/* eslint-disable prettier/prettier, @typescript-eslint/no-explicit-any */

import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useState } from "react";
import { formatarData } from "@/lib/content";
import {
  getCategoriaPorSlug,
  getSubcategorias,
  getArtigosPorCategoria,
  getNoticiasPorCategoria,
} from "@/lib/categorias";
import { EditorialHighlights } from "@/components/editorial/EditorialHighlights";
import { EditorialSearch } from "@/components/editorial/EditorialSearch";

export const Route = createFileRoute("/categorias/$categoria")({
  loader: async ({ params }) => {
    if (params.categoria === "teorias-sob-investigacao") throw notFound();

    const categoria = await getCategoriaPorSlug({ data: params.categoria });
    if (!categoria) {
      return { categoria: null, subcategorias: [], artigos: [], noticias: [] };
    }

    const [subcategorias, artigosResult, noticiasResult] = await Promise.all([
      categoria.parent_id === null
        ? getSubcategorias({ data: categoria.id })
        : Promise.resolve([]),
      getArtigosPorCategoria({ data: params.categoria }),
      getNoticiasPorCategoria({ data: params.categoria }),
    ]);

    return {
      categoria,
      subcategorias,
      artigos: artigosResult.artigos,
      noticias: noticiasResult.noticias,
    };
  },
  head: ({ loaderData }) => {
    const categoria = loaderData?.categoria;
    if (!categoria) {
      return {
        meta: [
          { title: "Categoria não encontrada — DigitalTech" },
          { name: "robots", content: "noindex,follow" },
        ],
      };
    }

    const canonicalUrl =
      "https://www.digitaltech.digital/categorias/" + encodeURIComponent(categoria.slug);
    const description = "Artigos e notícias sobre " + categoria.nome + " no DigitalTech.";
    return {
      meta: [
        { title: categoria.nome + " — DigitalTech" },
        { name: "description", content: description },
        { property: "og:type", content: "website" },
        { property: "og:title", content: categoria.nome + " — DigitalTech" },
        { property: "og:description", content: description },
        { property: "og:url", content: canonicalUrl },
        { name: "twitter:card", content: "summary" },
      ],
      links: [{ rel: "canonical", href: canonicalUrl }],
    };
  },
  component: CategoriaPage,
});

function CategoriaPage() {
  const { categoria, subcategorias, artigos, noticias } = Route.useLoaderData();
  const [aba, setAba] = useState<"artigos" | "noticias">("artigos");
  const [busca, setBusca] = useState("");

  if (!categoria) {
    return (
      <div className="mx-auto max-w-2xl px-6 pt-28 pb-24 text-center">
        <h1 className="font-display text-3xl font-bold text-[var(--text-primary)]">
          Categoria não encontrada
        </h1>
        <Link to="/" className="mt-6 inline-block text-[13px] text-[color:var(--primary-cyan)]">
          ← Voltar ao início
        </Link>
      </div>
    );
  }

  const termo = busca.trim().toLocaleLowerCase("pt-BR");
  const conteudos = aba === "artigos"
    ? artigos.map((item: any) => {
        const dataISO = item.data_publicacao instanceof Date
          ? item.data_publicacao.toISOString().slice(0, 10)
          : String(item.data_publicacao).slice(0, 10);
        return {
          id: item.id,
          slug: item.slug,
          href: `/artigos/${item.slug}`,
          titulo: item.titulo,
          resumo: item.resumo,
          categoria: item.categoria,
          imagem: item.imagem_url,
          dataISO,
          leitura: item.tempo_leitura,
          destaque: Boolean(item.editoria_destaque),
        };
      })
    : noticias.map((item: any) => {
        const dataISO = item.data_publicacao instanceof Date
          ? item.data_publicacao.toISOString().slice(0, 10)
          : String(item.data_publicacao).slice(0, 10);
        return {
          id: item.id,
          slug: item.slug,
          href: `/noticias/${item.slug}`,
          titulo: item.titulo,
          resumo: item.resumo,
          categoria: item.categoria_nome,
          imagem: item.cover_image,
          dataISO,
          leitura: item.tempo_leitura,
          destaque: Boolean(item.destaque),
        };
      });

  const filtrados = conteudos.filter((item: any) =>
    !termo || [item.titulo, item.resumo, item.categoria]
      .some((value) => String(value ?? "").toLocaleLowerCase("pt-BR").includes(termo))
  );
  const destaque = filtrados.find((item: any) => item.destaque) ?? filtrados[0];
  const secundarias = filtrados.filter((item: any) => item.slug !== destaque?.slug).slice(0, 3);
  const heroSlugs = new Set([destaque?.slug, ...secundarias.map((item: any) => item.slug)]);
  const demais = filtrados.filter((item: any) => !heroSlugs.has(item.slug));

  return (
    <main className="min-h-screen bg-[var(--bg-primary)] pb-24 text-[var(--text-primary)]">
      <EditorialHighlights
        label={`${aba === "artigos" ? "Artigos" : "Notícias"} em destaque em ${categoria.nome}`}
        featured={destaque ? {
          href: destaque.href,
          title: destaque.titulo,
          category: destaque.categoria || categoria.nome,
          image: destaque.imagem,
          summary: destaque.resumo,
          meta: [formatarData(destaque.dataISO), destaque.leitura ? `${destaque.leitura} min de leitura` : ""].filter(Boolean).join(" · "),
        } : null}
        secondary={secundarias.map((item: any) => ({
          href: item.href,
          title: item.titulo,
          category: item.categoria || categoria.nome,
          image: item.imagem,
          summary: item.resumo,
          meta: formatarData(item.dataISO),
        }))}
      />

      <div className="mx-auto max-w-6xl px-6">
        <header className="border-b border-[var(--glass-border)] pb-7 pt-8">
          <Link
            to="/"
            hash="categorias"
            className="text-[13px] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
          >
            ← Categorias
          </Link>
          <div className="mt-6 text-[11px] uppercase tracking-[0.22em] text-[color:var(--primary-cyan)]">
            Categoria
          </div>
          <h1 className="mt-2 font-display text-3xl font-bold text-[var(--text-primary)] md:text-4xl">
            {categoria.nome}
          </h1>
          {categoria.descricao && (
            <p className="mt-3 max-w-2xl text-[15px] text-[var(--text-secondary)]">
              {categoria.descricao}
            </p>
          )}
          <div className="mt-6 max-w-2xl">
            <EditorialSearch
              value={busca}
              onChange={setBusca}
              placeholder={`Buscar em ${categoria.nome}...`}
              label={`Pesquisar em ${categoria.nome}`}
            />
          </div>

          {subcategorias.length > 0 && (
            <nav aria-label="Subcategorias" className="mt-6 flex flex-wrap gap-3">
              {subcategorias.map((subcategoria: any) => (
                <Link
                  key={subcategoria.slug}
                  to="/categorias/$categoria"
                  params={{ categoria: subcategoria.slug }}
                  className="rounded-full border border-[var(--glass-border)] px-4 py-2 text-[13px] text-[var(--text-secondary)] transition-colors hover:border-[color:var(--primary-cyan)] hover:text-[color:var(--primary-cyan)]"
                >
                  {subcategoria.nome}
                </Link>
              ))}
            </nav>
          )}

          <div className="mt-8 flex gap-2 border-b border-[var(--glass-border)]">
            <button
              onClick={() => setAba("artigos")}
              className={`-mb-px border-b-2 px-4 py-2.5 text-[13px] font-medium transition-colors ${
                aba === "artigos"
                  ? "border-[color:var(--primary-cyan)] text-[var(--text-primary)]"
                  : "border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              }`}
            >
              Artigos ({artigos.length})
            </button>
            <button
              onClick={() => setAba("noticias")}
              className={`-mb-px border-b-2 px-4 py-2.5 text-[13px] font-medium transition-colors ${
                aba === "noticias"
                  ? "border-[color:var(--primary-cyan)] text-[var(--text-primary)]"
                  : "border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              }`}
            >
              Notícias ({noticias.length})
            </button>
          </div>
        </header>

        <section className="pt-9">
          <div className="mb-5 flex items-end justify-between">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[.2em] text-[var(--primary-cyan)]">
                Arquivo
              </p>
              <h2 className="mt-2 font-display text-2xl font-bold">
                {aba === "artigos" ? "Artigos recentes" : "Notícias recentes"}
              </h2>
            </div>
            <span className="text-xs text-[var(--text-muted)]">{demais.length} publicação(ões)</span>
          </div>
          {demais.length === 0 ? (
            <p className="py-12 text-[15px] text-[var(--text-secondary)]">
              {filtrados.length === 0
                ? `Nenhum conteúdo encontrado em ${categoria.nome}.`
                : "Não há outras publicações além dos destaques."}
            </p>
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {demais.map((item: any) => (
                <Link
                  key={item.id}
                  to={item.href as never}
                  className="card-border group block overflow-hidden rounded-2xl bg-[rgba(22,31,48,0.55)] backdrop-blur-md transition-transform duration-300 hover:-translate-y-0.5"
                >
                  {item.imagem ? (
                    <div className="aspect-[16/9] w-full overflow-hidden bg-[var(--bg-secondary)]">
                      <img src={item.imagem} alt={item.titulo} loading="lazy" className="h-full w-full object-cover" />
                    </div>
                  ) : (
                    <div className="aspect-[16/9] w-full bg-[radial-gradient(circle_at_30%_20%,rgba(0,212,255,.16),transparent_55%),#101a2c]" />
                  )}
                  <div className="p-6">
                    <div className="text-[11px] uppercase tracking-[0.18em] text-[color:var(--primary-cyan)]">
                      {item.categoria || categoria.nome}
                    </div>
                    <h3 className="mt-2 font-display text-[16px] font-semibold leading-snug text-[var(--text-primary)] transition-colors group-hover:text-[color:var(--primary-cyan)]">
                      {item.titulo}
                    </h3>
                    <p className="mt-2 text-[13px] leading-relaxed text-[var(--text-secondary)]">
                      {item.resumo}
                    </p>
                    <div className="mt-4 flex items-center gap-3 text-[12px] text-[var(--text-secondary)]">
                      <time dateTime={item.dataISO}>{formatarData(item.dataISO)}</time>
                      {item.leitura && (
                        <>
                          <span className="h-1 w-1 rounded-full bg-[var(--text-secondary)]/40" />
                          <span>{typeof item.leitura === "number" ? `${item.leitura} min` : item.leitura} de leitura</span>
                        </>
                      )}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
