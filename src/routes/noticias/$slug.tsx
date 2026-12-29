import { createFileRoute, Link } from "@tanstack/react-router";
import { marked } from "marked";
import { NewsCardPequeno } from "@/components/noticias/NewsCard";
import type { Noticia } from "@/components/noticias/dados";
import { formatarData } from "@/lib/content";
import { getNoticiaPorSlug, getNoticias } from "@/lib/noticias";

type NoticiaRow = NonNullable<Awaited<ReturnType<typeof getNoticiaPorSlug>>>;

function paraNoticia(n: NoticiaRow): Noticia {
  const dataISO = n.data_publicacao
    ? n.data_publicacao instanceof Date
      ? n.data_publicacao.toISOString().slice(0, 10)
      : String(n.data_publicacao).slice(0, 10)
    : "";
  return {
    slug: n.slug,
    titulo: n.titulo,
    resumo: n.resumo,
    metaTitle: n.meta_title ?? n.titulo,
    metaDescription: n.meta_description ?? n.resumo,
    coverImageAlt: n.imagem_alt ?? n.titulo,
    conteudoMd: n.conteudo_md ?? "",
    conteudoHtml: n.conteudo_html ?? "",
    categoria: n.categoria_slug ?? "",
    categoriaLabel: n.categoria_nome ?? "",
    fonte: n.fonte ?? "",
    fonteUrl: n.url_fonte ?? "",
    data: dataISO ? formatarData(dataISO) : "Data não informada",
    dataISO,
    destaque: Boolean(n.destaque),
    coverImage: n.cover_image ?? "",
    tempoLeitura: n.tempo_leitura ?? 5,
  };
}

export const Route = createFileRoute("/noticias/$slug")({
  loader: async ({ params }) => {
    const row = await getNoticiaPorSlug({ data: params.slug });
    if (!row) return { noticia: null as Noticia | null, relacionadas: [] as Noticia[] };

    const noticia = paraNoticia(row);

    const todas = await getNoticias();
    const relacionadas = todas
      .filter((n) => n.categoria_slug === row.categoria_slug && n.slug !== row.slug)
      .slice(0, 2)
      .map(paraNoticia);

    return { noticia, relacionadas };
  },
  head: ({ loaderData }) => {
    const noticia = loaderData?.noticia;
    if (!noticia) return { meta: [{ title: "Notícia não encontrada — DIGITALTECH" }] };
    const url = `https://www.digitaltech.digital/noticias/${noticia.slug}`;
    return {
      meta: [
        { title: `${noticia.metaTitle || noticia.titulo} — DIGITALTECH` },
        { name: "author", content: "DigitalTech" },
        ...(noticia.metaDescription || noticia.resumo ? [{ name: "description", content: noticia.metaDescription || noticia.resumo }] : []),
        { property: "og:type", content: "article" },
        { property: "og:title", content: noticia.metaTitle || noticia.titulo },
        ...(noticia.metaDescription || noticia.resumo ? [{ property: "og:description", content: noticia.metaDescription || noticia.resumo }] : []),
        { property: "og:image", content: noticia.coverImage },
        { property: "og:url", content: url },
        { property: "og:site_name", content: "DIGITALTECH" },
        { name: "twitter:card", content: "summary_large_image" },
        { name: "twitter:title", content: noticia.metaTitle || noticia.titulo },
      ],
      links: [
        { rel: "canonical", href: url },
        { rel: "alternate", type: "text/markdown", href: `https://www.digitaltech.digital/md/noticias/${noticia.slug}` },
      ],
    };
  },
  component: NoticiaPage,
});

function NoticiaPage() {
  const { noticia, relacionadas } = Route.useLoaderData();

  if (!noticia) {
    return (
      <div className="min-h-screen bg-[var(--bg-primary)]">
        <div className="mx-auto max-w-2xl px-4 py-20 text-center">
          <p className="text-6xl mb-4 text-[var(--text-muted)]">404</p>
          <h1 className="font-display text-2xl font-bold text-white">Notícia não encontrada</h1>
          <Link
            to="/noticias"
            className="mt-4 inline-block text-[color:var(--primary-cyan)] hover:underline"
          >
            Voltar para notícias
          </Link>
        </div>
      </div>
    );
  }

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    headline: noticia.metaTitle || noticia.titulo,
    description: noticia.metaDescription || noticia.resumo || undefined,
    image: noticia.coverImage ? [noticia.coverImage] : [],
    datePublished: noticia.dataISO || undefined,
    author: { "@type": "Organization", name: "DigitalTech", url: "https://www.digitaltech.digital/sobre" },
    publisher: { "@type": "Organization", name: "DIGITALTECH" },
    mainEntityOfPage: `https://www.digitaltech.digital/noticias/${noticia.slug}`,
    inLanguage: "pt-BR",
    isBasedOn: noticia.fonteUrl || undefined,
  };

  const corpoHtml = noticia.conteudoHtml
    ? noticia.conteudoHtml
    : (marked.parse(noticia.conteudoMd ?? "", { async: false }) as string);

  return (
    <div className="min-h-screen bg-[var(--bg-primary)]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <main className="mx-auto max-w-3xl px-4 pt-[var(--header-clearance)] pb-8">
        <Link to="/noticias" className="text-sm text-[color:var(--primary-cyan)] hover:underline">
          ← Notícias
        </Link>

        <div className="mt-3">
          <div className="mb-2 flex items-center gap-2">
            {noticia.categoriaLabel ? (
              <span className="text-xs font-bold uppercase tracking-wider px-2 py-0.5 rounded-full text-[color:var(--primary-cyan)] bg-[color:var(--primary-cyan)]/10">
                {noticia.categoriaLabel}
              </span>
            ) : null}
            <span className="text-xs text-[var(--text-muted)]">{noticia.tempoLeitura} min</span>
          </div>
          <h1 className="font-display text-3xl font-bold text-white leading-tight">
            {noticia.titulo}
          </h1>
          {noticia.dataISO ? (
            <time dateTime={noticia.dataISO} className="mt-2 block text-sm text-[var(--text-muted)]">
              {noticia.data}
            </time>
          ) : (
            <span className="mt-2 block text-sm text-[var(--text-muted)]">Data não informada</span>
          )}
        </div>

        {noticia.coverImage && (
          <div className="mt-4 overflow-hidden rounded-2xl border border-[var(--glass-border)]">
            <img
              src={noticia.coverImage}
              alt={noticia.coverImageAlt || noticia.titulo}
              className="w-full h-64 object-cover"
            />
          </div>
        )}

        {noticia.resumo ? (
          <div className="mt-5 rounded-xl border border-[var(--glass-border)] bg-[var(--bg-card)] p-4">
            <p className="text-[var(--text-primary)] text-lg leading-relaxed font-medium">
              {noticia.resumo}
            </p>
          </div>
        ) : null}

        <div
          className="prose prose-invert max-w-none mt-5 text-[var(--text-primary)] [&_h2]:mb-3 [&_h2]:mt-7 [&_h3]:mb-2 [&_h3]:mt-5 [&_p]:my-3 [&_ul]:my-3 [&_ol]:my-3 [&_li]:my-1 [&_img]:my-5"
          dangerouslySetInnerHTML={{ __html: corpoHtml }}
        />

        {(noticia.fonte || noticia.fonteUrl) ? (
          <p className="mt-4 text-sm text-[var(--text-muted)]">
            Fonte original:{" "}
          {noticia.fonteUrl ? (
            <a href={noticia.fonteUrl} target="_blank" rel="noopener noreferrer" className="text-[var(--text-secondary)] font-medium underline">
              {noticia.fonte || noticia.fonteUrl}
            </a>
          ) : (
            <span className="text-[var(--text-secondary)] font-medium">{noticia.fonte}</span>
          )}
          </p>
        ) : null}

        {relacionadas.length > 0 && (
          <section className="mt-8">
            <h2 className="mb-3 font-display text-lg font-bold text-white">
              Notícias relacionadas
            </h2>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {relacionadas.map((n) => (
                <NewsCardPequeno key={n.slug} n={n} />
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
