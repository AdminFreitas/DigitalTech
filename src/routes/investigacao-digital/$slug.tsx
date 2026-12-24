import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { MarkdownContent } from "@/components/investigacao/MarkdownContent";
import {
  getInvestigacaoPorSlug,
  getInvestigacoes,
  SUBCATEGORIAS_INVESTIGACAO,
} from "@/lib/investigacoes";

type Fonte = {
  titulo?: string;
  fonte?: string;
  url?: string;
  descricao?: string;
  confiabilidade?: {
    nivel?: string;
    justificativa?: string;
  };
};

type Evidencia = {
  titulo?: string;
  tipo?: string;
  descricao?: string;
  url?: string;
  confiabilidade?: {
    nivel?: string;
    justificativa?: string;
  };
};

export const Route = createFileRoute("/investigacao-digital/$slug")({
  validateSearch: (search: Record<string, unknown>) => ({
    pagina: Math.max(1, Math.floor(Number(search.pagina) || 1)),
  }),
  loaderDeps: ({ search }) => ({ pagina: search.pagina }),
  loader: async ({ params, deps }) => {
    const category = SUBCATEGORIAS_INVESTIGACAO.find(
      (item) => item.slug === params.slug,
    );

    if (category) {
      const rows = await getInvestigacoes({
        data: {
          limit: 13,
          offset: (deps.pagina - 1) * 12,
          subcategoria: params.slug,
        },
      });

      return {
        kind: "category" as const,
        category,
        items: rows.slice(0, 12),
        hasMore: rows.length > 12,
        pagina: deps.pagina,
      };
    }

    const item = await getInvestigacaoPorSlug({ data: params.slug });
    if (!item) throw notFound();

    const related = await getInvestigacoes({
      data: { limit: 4, offset: 0, subcategoria: item.subcategoria_slug },
    });

    return {
      kind: "detail" as const,
      item,
      related: related.filter((entry) => entry.id !== item.id),
    };
  },
  head: ({ loaderData, params }) => {
    if (!loaderData) {
      return { meta: [{ title: "Investigação Digital — DIGITALTECH" }] };
    }

    if (loaderData.kind === "category") {
      return {
        meta: [
          {
            title: loaderData.category.nome + " — Investigação Digital | DIGITALTECH",
          },
          {
            name: "description",
            content: loaderData.category.descricao,
          },
        ],
        links: [
          {
            rel: "canonical",
            href: "https://www.digitaltech.digital/investigacao-digital/" + params.slug,
          },
        ],
      };
    }

    const article = loaderData.item;
    const url =
      "https://www.digitaltech.digital/investigacao-digital/" + article.slug;

    return {
      meta: [
        {
          title: article.titulo + " — Investigação Digital | DIGITALTECH",
        },
        { name: "description", content: article.resumo },
        { property: "og:type", content: "article" },
        { property: "og:title", content: article.titulo },
        { property: "og:description", content: article.resumo },
        { property: "og:url", content: url },
        ...(article.imagem_url
          ? [{ property: "og:image", content: article.imagem_url }]
          : []),
        { name: "twitter:card", content: "summary_large_image" },
      ],
      links: [{ rel: "canonical", href: url }],
      scripts: [
        {
          type: "application/ld+json",
          children: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Article",
            headline: article.titulo,
            description: article.resumo,
            datePublished: article.data_publicacao,
            dateModified: article.atualizado_em || article.data_publicacao,
            image: article.imagem_url || undefined,
            author: { "@type": "Organization", name: "DigitalTech" },
            publisher: {
              "@type": "Organization",
              name: "DigitalTech",
              url: "https://www.digitaltech.digital",
            },
            mainEntityOfPage: url,
          }),
        },
      ],
    };
  },
  component: Page,
});

function confiabilidadeLabel(nivel?: string) {
  const labels: Record<string, string> = {
    alta: "Alta",
    media: "Média",
    baixa: "Baixa",
    nao_verificada: "Não verificada",
  };

  return nivel ? labels[nivel] || "Não classificada" : "Não classificada";
}

function Page() {
  const data = Route.useLoaderData();

  if (data.kind === "category") {
    return (
      <main className="min-h-screen bg-[var(--bg-primary)] px-6 pb-24 pt-28 text-[var(--text-primary)]">
        <div className="mx-auto max-w-6xl">
          <nav aria-label="Breadcrumb" className="text-xs text-[var(--text-muted)]">
            <Link to="/investigacao-digital">Investigação Digital</Link> /{" "}
            {data.category.nome}
          </nav>
          <header className="mt-6 max-w-3xl">
            <p className="text-xs font-bold uppercase tracking-[.2em] text-[#a99cff]">
              Editoria
            </p>
            <h1 className="mt-3 font-display text-3xl font-bold md:text-4xl">
              {data.category.nome}
            </h1>
            <p className="mt-3 text-sm text-[var(--text-secondary)]">
              {data.category.descricao}
            </p>
          </header>

          {data.items.length === 0 ? (
            <div className="mt-10 rounded-2xl border border-[var(--glass-border)] p-8 text-sm text-[var(--text-secondary)]">
              Ainda não há investigações publicadas nesta subcategoria.
            </div>
          ) : (
            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {data.items.map((item) => (
                <Link
                  key={item.id}
                  to="/investigacao-digital/$slug"
                  params={{ slug: item.slug }}
                  className="overflow-hidden rounded-2xl border border-[var(--glass-border)] bg-[var(--bg-card)] hover:border-[#8b7cff]/60"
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
                    <h2 className="font-semibold">{item.titulo}</h2>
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
          )}

          <nav
            aria-label="Paginação da subcategoria"
            className="mt-10 flex items-center justify-between"
          >
            {data.pagina > 1 ? (
              <Link
                to="/investigacao-digital/$slug"
                params={{ slug: data.category.slug }}
                search={{ pagina: data.pagina - 1 }}
                className="rounded-lg border border-[var(--glass-border)] px-4 py-2 text-sm"
              >
                ← Anterior
              </Link>
            ) : (
              <span />
            )}
            {data.hasMore && (
              <Link
                to="/investigacao-digital/$slug"
                params={{ slug: data.category.slug }}
                search={{ pagina: data.pagina + 1 }}
                className="rounded-lg border border-[var(--glass-border)] px-4 py-2 text-sm"
              >
                Próxima →
              </Link>
            )}
          </nav>
        </div>
      </main>
    );
  }

  const { item, related } = data;
  const fontes = Array.isArray(item.fontes) ? (item.fontes as Fonte[]) : [];
  const evidencias = Array.isArray(item.evidencias)
    ? (item.evidencias as Evidencia[])
    : [];
  const minutos =
    item.tempo_leitura ||
    Math.max(1, Math.ceil((item.conteudo_md || "").trim().split(/\s+/).length / 220)) + " min";

  return (
    <article className="min-h-screen bg-[var(--bg-primary)] px-6 pb-24 pt-28 text-[var(--text-primary)]">
      <div className="mx-auto max-w-3xl">
        <nav aria-label="Breadcrumb" className="text-xs text-[var(--text-muted)]">
          <Link to="/investigacao-digital">Investigação Digital</Link> /{" "}
          <Link
            to="/investigacao-digital/$slug"
            params={{ slug: item.subcategoria_slug }}
          >
            {item.subcategoria}
          </Link>
        </nav>

        <header className="mt-7 border-b border-[var(--glass-border)] pb-8">
          <p className="text-xs font-bold uppercase tracking-[.2em] text-[#a99cff]">
            {item.subcategoria}
          </p>
          <h1 className="mt-3 font-display text-3xl font-bold leading-tight md:text-5xl">
            {item.titulo}
          </h1>
          {item.subtitulo && (
            <p className="mt-3 text-lg text-[var(--text-secondary)]">
              {item.subtitulo}
            </p>
          )}
          <p className="mt-4 text-base leading-relaxed text-[var(--text-secondary)]">
            {item.resumo}
          </p>
          <div className="mt-5 flex flex-wrap gap-3 text-xs text-[var(--text-muted)]">
            <time>
              Publicado em{" "}
              {new Date(item.data_publicacao).toLocaleDateString("pt-BR")}
            </time>
            {item.atualizado_em && (
              <time>
                Atualizado em{" "}
                {new Date(item.atualizado_em).toLocaleDateString("pt-BR")}
              </time>
            )}
            <span>{minutos} de leitura</span>
            <span>Redação DigitalTech</span>
          </div>
        </header>

        {item.imagem_url && (
          <figure className="mt-8">
            <img
              src={item.imagem_url}
              alt={item.imagem_alt || item.titulo}
              className="max-h-[34rem] w-full rounded-2xl object-cover"
            />
          </figure>
        )}

        <div className="mt-9 text-[15px] leading-8 text-[var(--text-secondary)]">
          <MarkdownContent content={item.conteudo_md || ""} />
        </div>

        {fontes.length > 0 && (
          <section className="mt-12 border-t border-[var(--glass-border)] pt-7">
            <h2 className="font-display text-xl font-bold">Fontes consultadas</h2>
            <ol className="mt-4 list-decimal space-y-3 pl-5 text-sm text-[var(--text-secondary)]">
              {fontes.map((source, index) => (
                <li key={index}>
                  {source.url && /^https:\/\//i.test(source.url) ? (
                    <a
                      href={source.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[var(--primary-cyan)] underline"
                    >
                      {source.titulo || source.fonte || source.url}
                    </a>
                  ) : (
                    source.titulo || source.fonte || "Referência"
                  )}
                  <span className="ml-2 text-xs text-[var(--text-muted)]">
                    Confiabilidade: {confiabilidadeLabel(source.confiabilidade?.nivel)}
                  </span>
                  {source.confiabilidade?.justificativa && (
                    <p className="text-xs text-[var(--text-muted)]">
                      {source.confiabilidade.justificativa}
                    </p>
                  )}
                  {source.descricao && <p>{source.descricao}</p>}
                </li>
              ))}
            </ol>
          </section>
        )}

        {evidencias.length > 0 && (
          <section className="mt-10 border-t border-[var(--glass-border)] pt-7">
            <h2 className="font-display text-xl font-bold">Evidências relacionadas</h2>
            <ul className="mt-4 space-y-3 text-sm text-[var(--text-secondary)]">
              {evidencias.map((evidence, index) => (
                <li
                  key={index}
                  className="rounded-xl border border-[var(--glass-border)] p-4"
                >
                  <strong className="text-[var(--text-primary)]">
                    {evidence.titulo || evidence.tipo || "Evidência"}
                  </strong>
                  <p className="mt-1 text-xs text-[var(--text-muted)]">
                    Confiabilidade:{" "}
                    {confiabilidadeLabel(evidence.confiabilidade?.nivel)}
                  </p>
                  {evidence.confiabilidade?.justificativa && (
                    <p className="mt-1 text-xs text-[var(--text-muted)]">
                      {evidence.confiabilidade.justificativa}
                    </p>
                  )}
                  {evidence.descricao && <p className="mt-1">{evidence.descricao}</p>}
                  {evidence.url && /^https:\/\//i.test(evidence.url) && (
                    <a
                      href={evidence.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-2 inline-block text-[var(--primary-cyan)] underline"
                    >
                      Consultar evidência
                    </a>
                  )}
                </li>
              ))}
            </ul>
          </section>
        )}

        <section className="mt-12 border-t border-[var(--glass-border)] pt-7">
          <h2 className="font-display text-xl font-bold">Outras investigações</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {related.map((entry) => (
              <Link
                key={entry.id}
                to="/investigacao-digital/$slug"
                params={{ slug: entry.slug }}
                className="rounded-xl border border-[var(--glass-border)] p-4 text-sm hover:border-[#8b7cff]/60"
              >
                {entry.titulo}
              </Link>
            ))}
          </div>
        </section>
      </div>
    </article>
  );
}
