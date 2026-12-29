import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { formatarData } from "@/lib/content";
import { getArtigoPorSlug, getArtigosRelacionados } from "@/lib/artigos";
import { ServiceCTA } from "@/components/ServiceCTA";

function normalizarHtml(html: string) {
  let index = 0;
  return html.replace(
    /<(h2|h3)([^>]*)>([\s\S]*?)<\/\1>/gi,
    (match, tag: string, attrs: string, content: string) => {
      if (/\bid=/.test(attrs)) return match;
      const plain = content
        .replace(/<[^>]*>/g, "")
        .replace(/&[^;]+;/g, " ")
        .trim();
      const slug =
        plain
          .toLocaleLowerCase("pt-BR")
          .normalize("NFD")
          .replace(/[\u0300-\u036f]/g, "")
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-|-$/g, "") || "secao";
      index += 1;
      return `<${tag}${attrs} id="sec-${slug}-${index}">${content}</${tag}>`;
    },
  );
}

export const Route = createFileRoute("/artigos/$slug")({
  loader: async ({ params }) => {
    const row = await getArtigoPorSlug({ data: params.slug });
    if (!row) throw notFound();
    const relacionados = await getArtigosRelacionados({
      data: { categoriaId: Number(row.categoria_id), slug: row.slug },
    });
    const data =
      row.data_publicacao instanceof Date
        ? row.data_publicacao.toISOString().slice(0, 10)
        : String(row.data_publicacao).slice(0, 10);
    const html = String(row.conteudo_html ?? "");
    const headings = [...html.matchAll(/<h([23])[^>]*>([\s\S]*?)<\/h[23]>/gi)]
      .map((match, index) => {
        const title = match[2]
          .replace(/<[^>]*>/g, "")
          .replace(/&[^;]+;/g, " ")
          .trim();
        const slug =
          title
            .toLocaleLowerCase("pt-BR")
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/^-|-$/g, "") || "secao";
        return { level: Number(match[1]), title, id: `sec-${slug}-${index + 1}` };
      })
      .filter((item) => item.title);
    return {
      slug: row.slug,
      title: row.titulo,
      category: row.categoria,
      categorySlug: row.categoria_slug,
      parentCategory: row.categoria_pai,
      parentCategorySlug: row.categoria_pai_slug,
      excerpt: row.resumo,
      date: data,
      updated:
        row.atualizado_em instanceof Date
          ? row.atualizado_em.toISOString().slice(0, 10)
          : row.atualizado_em
            ? String(row.atualizado_em).slice(0, 10)
            : null,
      readTime: row.tempo_leitura == null ? null : String(row.tempo_leitura),
      html: normalizarHtml(html),
      headings,
      relacionados,
      imageUrl: row.imagem_url ?? null,
      imageAlt: row.imagem_alt ?? null,
      imageSource: row.imagem_fonte ?? null,
      imageAuthor: row.imagem_autor ?? null,
      imageAuthorLink: row.imagem_link ?? null,
    };
  },
  head: ({ loaderData, params }) => {
    const article = loaderData;
    const url = `https://www.digitaltech.digital/artigos/${params.slug}`;
    if (!article) {
      return {
        meta: [
          { title: "Artigo não encontrado — DigitalTech" },
          { name: "robots", content: "noindex,follow" },
        ],
      };
    }
    return {
      meta: [
        { title: `${article.title} — DigitalTech` },
        { name: "author", content: "DigitalTech" },\n        { name: "description", content: article.excerpt },
        { property: "og:type", content: "article" },
        { property: "og:title", content: article.title },
        { property: "og:description", content: article.excerpt },
        { property: "og:url", content: url },
        { property: "og:site_name", content: "DigitalTech" },
        ...(article.imageUrl ? [{ property: "og:image", content: article.imageUrl }] : []),
        { property: "article:published_time", content: article.date },
        { property: "article:section", content: article.category },
        { name: "twitter:card", content: "summary_large_image" },
      ],
      links: [
        { rel: "canonical", href: url },
        { rel: "alternate", type: "text/markdown", href: `https://www.digitaltech.digital/md/artigos/${params.slug}` },
      ],
      scripts: [
        {
          type: "application/ld+json",
          children: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Article",
            headline: article.title,
            description: article.excerpt,
            datePublished: article.date,
            dateModified: article.updated || article.date,
            mainEntityOfPage: url,
            image: article.imageUrl ? [article.imageUrl] : undefined,
            articleSection: article.category,
            inLanguage: "pt-BR",
            author: { "@type": "Organization", name: "DigitalTech", url: "https://www.digitaltech.digital/sobre" },
            publisher: {
              "@type": "Organization",
              name: "DigitalTech",
              url: "https://www.digitaltech.digital/",
            },
          }),
        },
      ],
    };
  },
  component: ArtigoPage,
});

function ArtigoPage() {
  const artigo = Route.useLoaderData();
  return (
    <main className="min-h-screen bg-[var(--bg-primary)] px-5 pb-10 pt-[var(--header-clearance)] text-[var(--text-primary)] md:px-8">
      <article className="mx-auto max-w-7xl">
        <nav aria-label="Trilha de navegação" className="pt-3 text-xs text-[var(--text-muted)]">
          <Link to="/" className="hover:text-white">
            Início
          </Link>
          <span className="mx-2">/</span>
          {artigo.parentCategorySlug ? (
            <>
              <Link
                to="/categorias/$categoria"
                params={{ categoria: artigo.parentCategorySlug }}
                className="hover:text-white"
              >
                {artigo.parentCategory}
              </Link>
              <span className="mx-2">/</span>
            </>
          ) : null}
          <Link
            to="/categorias/$categoria"
            params={{ categoria: artigo.categorySlug }}
            className="hover:text-white"
          >
            {artigo.category}
          </Link>
        </nav>
        <div className="mt-4 grid gap-6 xl:grid-cols-[minmax(0,1fr)_280px]">
          <div className="min-w-0">
            <header className="border-b border-[var(--glass-border)] pb-5">
              <p className="text-[10px] font-bold uppercase tracking-[.22em] text-[var(--primary-cyan)]">
                {artigo.category}
              </p>
              <h1 className="mt-2 max-w-5xl font-display text-3xl font-bold leading-[1.08] tracking-tight md:text-5xl xl:text-6xl">
                {artigo.title}
              </h1>
              {artigo.excerpt ? (
                <p className="mt-3 max-w-4xl text-lg leading-7 text-[var(--text-secondary)] md:text-xl">
                  {artigo.excerpt}
                </p>
              ) : null}
              <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[var(--text-muted)]">
                <span>DigitalTech</span>
                <time dateTime={artigo.date}>{formatarData(artigo.date)}</time>
                {artigo.updated && artigo.updated !== artigo.date ? (
                  <span>Atualizado em {formatarData(artigo.updated)}</span>
                ) : null}
                {artigo.readTime ? <span>{artigo.readTime} de leitura</span> : null}
              </div>
            </header>
            {artigo.imageUrl ? (
              <figure className="mt-5 overflow-hidden rounded-2xl border border-[var(--glass-border)] bg-[var(--bg-card)]">
                <img
                  src={artigo.imageUrl}
                  alt={artigo.imageAlt || artigo.title}
                  className="max-h-[620px] w-full object-cover"
                  fetchPriority="high"
                />
                {artigo.imageAuthor || artigo.imageSource ? (
                  <figcaption className="px-4 py-3 text-[11px] text-[var(--text-muted)]">
                    {artigo.imageAuthor ? (
                      <>
                        Crédito:{" "}
                        {artigo.imageAuthorLink ? (
                          <a
                            href={artigo.imageAuthorLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="underline"
                          >
                            {artigo.imageAuthor}
                          </a>
                        ) : (
                          artigo.imageAuthor
                        )}
                      </>
                    ) : null}
                    {artigo.imageSource ? (
                      <>
                        {artigo.imageAuthor ? " · " : ""}
                        Fonte: {artigo.imageSource}
                      </>
                    ) : null}
                  </figcaption>
                ) : null}
              </figure>
            ) : null}
            <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_220px]">
              <div className="min-w-0">
                <div
                  className="prose-digitaltech max-w-none text-[16px] leading-[1.9] text-[var(--text-secondary)] [&_a]:text-[var(--primary-cyan)] [&_a]:underline [&_blockquote]:my-5 [&_blockquote]:border-l-2 [&_blockquote]:border-[var(--primary-cyan)] [&_blockquote]:pl-5 [&_code]:rounded [&_code]:bg-[var(--bg-card)] [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:text-sm [&_h2]:mb-3 [&_h2]:mt-8 [&_h2]:font-display [&_h2]:text-2xl [&_h2]:font-bold [&_h2]:text-white [&_h3]:mb-2 [&_h3]:mt-6 [&_h3]:font-display [&_h3]:text-xl [&_h3]:font-semibold [&_h3]:text-white [&_img]:my-6 [&_img]:rounded-xl [&_li]:my-1 [&_ol]:my-4 [&_ol]:list-decimal [&_ol]:pl-6 [&_p]:my-3 [&_pre]:my-4 [&_pre]:overflow-x-auto [&_pre]:rounded-xl [&_pre]:bg-[var(--bg-card)] [&_pre]:p-5 [&_strong]:text-white [&_ul]:my-4 [&_ul]:list-disc [&_ul]:pl-6"
                  dangerouslySetInnerHTML={{ __html: artigo.html }}
                />
                <ServiceCTA context={artigo.category} />
                {artigo.relacionados.length ? (
                  <section className="mt-8 border-t border-[var(--glass-border)] pt-5">
                    <p className="text-[10px] font-bold uppercase tracking-[.2em] text-[var(--primary-cyan)]">
                      Continue lendo
                    </p>
                    <h2 className="mt-1 font-display text-xl font-bold text-white">
                      Mais desta editoria
                    </h2>
                    <div className="mt-3 grid gap-3 sm:grid-cols-2">
                      {artigo.relacionados.map((item) => (
                        <Link
                          key={item.id}
                          to="/artigos/$slug"
                          params={{ slug: item.slug }}
                          className="group overflow-hidden rounded-xl border border-[var(--glass-border)] bg-[var(--bg-card)] hover:border-[var(--primary-cyan)]/40"
                        >
                          <div className="aspect-[16/9] bg-[var(--bg-secondary)]">
                            {item.imagem_url ? (
                              <img
                                src={item.imagem_url}
                                alt={item.titulo}
                                loading="lazy"
                                className="h-full w-full object-cover"
                              />
                            ) : null}
                          </div>
                          <div className="p-3">
                            <p className="text-[10px] font-bold uppercase tracking-wider text-[var(--primary-cyan)]">
                              {item.categoria}
                            </p>
                            <h3 className="mt-2 line-clamp-2 font-semibold text-white group-hover:text-[var(--primary-cyan)]">
                              {item.titulo}
                            </h3>
                            <p className="mt-2 line-clamp-2 text-xs leading-5 text-[var(--text-secondary)]">
                              {item.resumo}
                            </p>
                          </div>
                        </Link>
                      ))}
                    </div>
                  </section>
                ) : null}
                <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--glass-border)] pt-4">
                  <Link
                    to="/artigos"
                    className="text-sm font-semibold text-[var(--primary-cyan)] hover:text-white"
                  >
                    ← Voltar aos artigos
                  </Link>
                  <button
                    onClick={() => {
                      if (typeof navigator !== "undefined" && navigator.clipboard)
                        void navigator.clipboard.writeText(window.location.href);
                    }}
                    className="rounded-full border border-[var(--glass-border)] px-4 py-2 text-xs text-[var(--text-secondary)] hover:border-[var(--primary-cyan)] hover:text-white"
                  >
                    Copiar link do artigo
                  </button>
                </div>
              </div>
              {artigo.headings.length >= 3 ? (
                <aside className="hidden lg:block">
                  <div className="sticky top-24 rounded-2xl border border-[var(--glass-border)] bg-[var(--bg-card)] p-4">
                    <p className="text-[10px] font-bold uppercase tracking-widest text-[var(--primary-cyan)]">
                      Neste artigo
                    </p>
                    <nav className="mt-3 space-y-2">
                      {artigo.headings.map((heading) => (
                        <a
                          key={heading.id}
                          href={`#${heading.id}`}
                          className={`block text-xs leading-5 text-[var(--text-secondary)] hover:text-white ${heading.level === 3 ? "pl-3" : "font-semibold"}`}
                        >
                          {heading.title}
                        </a>
                      ))}
                    </nav>
                  </div>
                </aside>
              ) : null}
            </div>
          </div>
        </div>
      </article>
    </main>
  );
}
