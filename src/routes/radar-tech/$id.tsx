import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { getRadarUpdateById } from "@/lib/radar";
import {
  formatarDataRadar,
  isoDateTimeRadar,
  rotuloClassificacao,
  urlFonteSegura,
  urlImagemSegura,
} from "@/lib/radar-format";
import { MarkdownContent } from "@/components/radar/MarkdownContent";

export const Route = createFileRoute("/radar-tech/$id")({
  loader: async ({ params }) => {
    const result = await getRadarUpdateById({ data: params.id });
    if (result.ok && !result.item) throw notFound();
    return result;
  },
  pendingComponent: () => (
    <main className="mx-auto min-h-screen max-w-3xl px-6 pt-[var(--header-clearance)]">
      <p className="text-sm text-[var(--text-secondary)]">Carregando atualização...</p>
    </main>
  ),
  head: ({ loaderData, params }) => {
    const item = loaderData?.ok ? loaderData.item : null;
    if (!item) {
      return { meta: [{ title: "Radar Tech — DIGITALTECH" }] };
    }

    const url = "https://www.digitaltech.digital/radar-tech/" + params.id;
    const published = isoDateTimeRadar(item.data_atualizacao);
    const imagemCapa = urlImagemSegura(
      item.evidencias?.find(
        (e) =>
          e.tipo === "imagem_item_visual" &&
          e.imagem_url &&
          e.imagem_autor?.trim() &&
          urlImagemSegura(e.imagem_credito_url) &&
          e.imagem_licenca?.trim() &&
          urlImagemSegura(e.imagem_licenca_url),
      )?.imagem_url,
    );
    return {
      meta: [
        { title: item.title + " — Radar Tech | DIGITALTECH" },
        { name: "description", content: item.resumo },
        { property: "og:type", content: "article" },
        { property: "og:title", content: item.title },
        { property: "og:description", content: item.resumo },
        { property: "og:url", content: url },
        { property: "og:site_name", content: "DIGITALTECH" },
        ...(imagemCapa
          ? [
              { property: "og:image", content: imagemCapa },
              {
                property: "og:image:alt",
                content:
                  item.evidencias?.find((e) => e.tipo === "imagem_item_visual")?.imagem_alt ||
                  item.title,
              },
              { name: "twitter:image", content: imagemCapa },
            ]
          : []),
        { name: "twitter:card", content: imagemCapa ? "summary_large_image" : "summary" },
        { name: "twitter:title", content: item.title },
        { name: "twitter:description", content: item.resumo },
      ],
      links: [{ rel: "canonical", href: url }],
      scripts: [
        {
          type: "application/ld+json",
          children: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Article",
            headline: item.title,
            description: item.resumo,
            datePublished: published,
            dateModified: published,
            mainEntityOfPage: url,
            articleSection: item.categoria,
            inLanguage: "pt-BR",
            publisher: {
              "@type": "Organization",
              name: "DIGITALTECH",
              url: "https://www.digitaltech.digital",
            },
          }),
        },
      ],
    };
  },
  component: RadarTechDetailPage,
});

function RadarTechDetailPage() {
  const result = Route.useLoaderData();

  if (!result.ok) {
    return (
      <main className="mx-auto min-h-screen max-w-3xl px-6 pt-[var(--header-clearance)] pb-20">
        <p
          role="alert"
          className="rounded-xl border border-amber-400/30 p-5 text-sm text-[var(--text-secondary)]"
        >
          Não foi possível carregar esta atualização. Tente novamente mais tarde.
        </p>
        <Link
          to="/radar-tech"
          className="mt-6 inline-block text-sm text-[color:var(--primary-cyan)] hover:underline"
        >
          ← Voltar ao Radar Tech
        </Link>
      </main>
    );
  }

  const item = result.item;
  if (!item) return null;

  const evidencias = Array.isArray(item.evidencias) ? item.evidencias : [];
  const imagens = evidencias
    .filter(
      (e) =>
        e.tipo === "imagem_item_visual" &&
        Boolean(e.imagem_autor?.trim()) &&
        Boolean(e.imagem_licenca?.trim()) &&
        Boolean(urlImagemSegura(e.imagem_credito_url)) &&
        Boolean(urlImagemSegura(e.imagem_licenca_url)),
    )
    .map((e) => ({ ...e, imagemSegura: urlImagemSegura(e.imagem_url) }))
    .filter((e) => Boolean(e.imagemSegura));
  const fontes = Array.isArray(item.fontes) ? item.fontes : [];
  const sourceMap = new Map(evidencias.map((e) => [e.url, e]));
  const links = [...new Set(fontes)]
    .map((raw) => {
      const url = urlFonteSegura(raw);
      if (!url) return null;
      const evidence = sourceMap.get(raw);
      return {
        url,
        title: evidence?.titulo || evidence?.fonte || new URL(url).hostname,
        date: evidence?.data_fonte || null,
      };
    })
    .filter((source): source is { url: string; title: string; date: string | null } =>
      Boolean(source),
    );

  return (
    <main className="min-h-screen bg-[var(--bg-primary)]">
      <article className="mx-auto max-w-3xl px-6 pb-24 pt-[var(--header-clearance)]">
        <Link to="/radar-tech" className="text-sm text-[color:var(--primary-cyan)] hover:underline">
          ← Radar Tech
        </Link>

        <header className="mt-8 border-b border-[var(--glass-border)] pb-8">
          <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold uppercase tracking-wider">
            {item.categoria && (
              <span className="rounded-full bg-[color:var(--primary-cyan)]/10 px-2.5 py-1 text-[color:var(--primary-cyan)]">
                {item.categoria}
              </span>
            )}
            <span className="text-[var(--text-muted)]">
              {rotuloClassificacao(item.classificacao)}
            </span>
          </div>
          <h1 className="mt-4 font-display text-3xl font-bold leading-tight text-[var(--text-primary)] md:text-5xl">
            {item.title}
          </h1>
          <p className="mt-4 text-lg leading-relaxed text-[var(--text-secondary)]">{item.resumo}</p>
          <time
            dateTime={isoDateTimeRadar(item.data_atualizacao)}
            className="mt-5 block text-sm text-[var(--text-muted)]"
          >
            Atualizado em {formatarDataRadar(item.data_atualizacao)}
          </time>
        </header>

        {imagens.length > 0 && (
          <section className="mt-9" aria-label="Imagens dos produtos e assuntos citados">
            <h2 className="mb-5 font-display text-xl font-semibold text-[var(--text-primary)]">
              Imagens relacionadas
            </h2>
            <div className="grid gap-5 sm:grid-cols-2">
              {imagens.map((imagem, index) => {
                const creditoUrl = urlImagemSegura(imagem.imagem_credito_url);
                const licencaUrl = urlImagemSegura(imagem.imagem_licenca_url);
                return (
                  <figure
                    key={imagem.produto || imagem.imagemSegura || index}
                    className="overflow-hidden rounded-2xl border border-[var(--glass-border)] bg-[var(--bg-card)]"
                  >
                    <img
                      src={imagem.imagemSegura || ""}
                      alt={imagem.imagem_alt || imagem.produto || item.title}
                      loading={index === 0 ? "eager" : "lazy"}
                      decoding="async"
                      className="aspect-video w-full object-cover"
                      onError={(event) => {
                        event.currentTarget.style.display = "none";
                      }}
                    />
                    <figcaption className="space-y-1 p-3 text-xs text-[var(--text-muted)]">
                      <span className="block font-medium text-[var(--text-secondary)]">
                        {imagem.produto || imagem.titulo || "Imagem relacionada"}
                      </span>
                      <span className="block">
                        {imagem.imagem_autor || "Autor não informado"}
                        {imagem.imagem_fonte ? " · " + imagem.imagem_fonte : ""}
                      </span>
                      <span className="flex flex-wrap gap-x-3 gap-y-1">
                        {creditoUrl && (
                          <a
                            href={creditoUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="underline hover:text-[color:var(--primary-cyan)]"
                          >
                            Ver origem
                          </a>
                        )}
                        {licencaUrl && (
                          <a
                            href={licencaUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="underline hover:text-[color:var(--primary-cyan)]"
                          >
                            Licença {imagem.imagem_licenca || ""}
                          </a>
                        )}
                      </span>
                    </figcaption>
                  </figure>
                );
              })}
            </div>
          </section>
        )}

        <section className="mt-9">
          <h2 className="mb-5 font-display text-xl font-semibold text-[var(--text-primary)]">
            Análise
          </h2>
          <MarkdownContent markdown={item.descricao || item.resumo} />
        </section>

        <section className="mt-12 border-t border-[var(--glass-border)] pt-8">
          <h2 className="font-display text-xl font-semibold text-[var(--text-primary)]">
            Fontes e evidências
          </h2>
          {links.length === 0 ? (
            <p className="mt-3 text-sm text-[var(--text-secondary)]">
              As fontes desta atualização não estão disponíveis.
            </p>
          ) : (
            <ul className="mt-4 space-y-3">
              {links.map((source) => (
                <li key={source.url} className="rounded-xl border border-[var(--glass-border)] p-4">
                  <a
                    href={source.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-medium text-[color:var(--primary-cyan)] hover:underline"
                  >
                    {source.title}
                  </a>
                  {source.date && (
                    <p className="mt-1 text-xs text-[var(--text-muted)]">
                      Data da fonte: {source.date}
                    </p>
                  )}
                  <p className="mt-1 break-all text-xs text-[var(--text-muted)]">{source.url}</p>
                </li>
              ))}
            </ul>
          )}
        </section>

        <div className="mt-12 border-t border-[var(--glass-border)] pt-8">
          <Link
            to="/radar-tech"
            className="text-sm font-medium text-[color:var(--primary-cyan)] hover:underline"
          >
            ← Ver todas as atualizações
          </Link>
        </div>
      </article>
    </main>
  );
}
