/* eslint-disable prettier/prettier */

import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { NewsCardPequeno } from "@/components/noticias/NewsCard";
import type { Noticia } from "@/components/noticias/dados";
import { formatarData } from "@/lib/content";
import { getNoticias, getCategorias } from "@/lib/noticias";
import { EditorialHighlights } from "@/components/editorial/EditorialHighlights";
import { EditorialSearch } from "@/components/editorial/EditorialSearch";

export const Route = createFileRoute("/noticias/")({
  head: () => ({
    meta: [
      { title: "Notícias — DIGITALTECH" },
      {
        name: "description",
        content:
          "Notícias de tecnologia, IA, engenharia e segurança, com indicação das fontes originais.",
      },
      { property: "og:type", content: "website" },
      { property: "og:title", content: "Notícias — DigitalTech" },
      {
        property: "og:description",
        content: "Acompanhe notícias e atualizações do setor de tecnologia.",
      },
      { property: "og:url", content: "https://www.digitaltech.digital/noticias" },
      { name: "twitter:card", content: "summary" },
    ],
    links: [{ rel: "canonical", href: "https://www.digitaltech.digital/noticias" }],
  }),
  loader: async () => {
    const [rows, cats] = await Promise.all([getNoticias(), getCategorias()]);
    const noticias: Noticia[] = rows.map((n) => {
      const dataISO =
        n.data_publicacao instanceof Date
          ? n.data_publicacao.toISOString().slice(0, 10)
          : String(n.data_publicacao).slice(0, 10);
      return {
        slug: n.slug,
        titulo: n.titulo,
        resumo: n.resumo,
        categoria: n.categoria_slug ?? "",
        categoriaLabel: n.categoria_nome ?? "",
        fonte: n.fonte ?? "",
        data: formatarData(dataISO),
        dataISO,
        destaque: Boolean(n.destaque),
        coverImage: n.cover_image ?? "",
        tempoLeitura: n.tempo_leitura ?? 5,
      };
    });
    const categorias = cats.map((c) => ({ slug: c.slug, label: c.nome }));
    return { noticias, categorias };
  },
  component: NoticiasHome,
});

function NoticiasHome() {
  const { noticias, categorias } = Route.useLoaderData();
  const [cat, setCat] = useState("todas");
  const [busca, setBusca] = useState("");
  const termo = busca.trim().toLocaleLowerCase("pt-BR");

  const destaquePrincipal = noticias.find((n) => n.destaque) ?? noticias[0];
  const destaquesSecundarios = noticias.filter((n) => n.slug !== destaquePrincipal?.slug).slice(0, 3);

  const outras = noticias
    .filter((n) => {
      const categoriaOk = cat === "todas" || n.categoria === cat;
      const buscaOk = !termo || [n.titulo, n.resumo, n.categoriaLabel, n.fonte]
        .some((value) => String(value ?? "").toLocaleLowerCase("pt-BR").includes(termo));
      return n.slug !== destaquePrincipal?.slug && categoriaOk && buscaOk;
    })
    .sort((a, b) => b.dataISO.localeCompare(a.dataISO));

  if (!destaquePrincipal) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--bg-primary)] text-[var(--text-secondary)]">
        Nenhuma notícia cadastrada ainda.
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--bg-primary)]">
      <EditorialHighlights
        label="Notícias em destaque"
        featured={destaquePrincipal ? {
          href: `/noticias/${destaquePrincipal.slug}`,
          title: destaquePrincipal.titulo,
          category: destaquePrincipal.categoriaLabel,
          image: destaquePrincipal.coverImage,
          summary: destaquePrincipal.resumo,
          meta: [destaquePrincipal.fonte, destaquePrincipal.data, `${destaquePrincipal.tempoLeitura} min`].filter(Boolean).join(" · "),
        } : null}
        secondary={destaquesSecundarios.map((item) => ({
          href: `/noticias/${item.slug}`,
          title: item.titulo,
          category: item.categoriaLabel,
          image: item.coverImage,
          summary: item.resumo,
          meta: item.data,
        }))}
      />

      {/* ÚLTIMAS NOTÍCIAS */}
      <section className="mx-auto max-w-6xl px-4 md:px-6 py-10">
        <header className="mb-7 border-b border-[var(--glass-border)] pb-7">
          <p className="text-[10px] font-bold uppercase tracking-[.24em] text-[var(--primary-cyan)]">Atualizações do setor</p>
          <h1 className="mt-3 font-display text-4xl font-bold text-white md:text-5xl">Notícias</h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-[var(--text-secondary)] md:text-base">
            Notícias de tecnologia, inteligência artificial, engenharia e segurança, com indicação das fontes originais.
          </p>
          <div className="mt-6">
            <EditorialSearch value={busca} onChange={setBusca} placeholder="Buscar por título, assunto ou fonte..." label="Pesquisar notícias" />
          </div>
        </header>
        <div className="flex items-center justify-between mb-5">
          <h2 className="font-display text-lg font-bold text-white">Mais notícias</h2>
          <span className="text-xs text-[var(--text-muted)]">{outras.length} notícias</span>
        </div>

        <div className="flex flex-wrap gap-2 mb-6">
          <button
            onClick={() => setCat("todas")}
            className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
              cat === "todas"
                ? "bg-[color:var(--primary-cyan)] text-[var(--bg-primary)]"
                : "bg-[var(--bg-card)] border border-[var(--glass-border)] text-[var(--text-secondary)] hover:border-[color:var(--primary-cyan)]/40 hover:text-white"
            }`}
          >
            Todas
          </button>
          {categorias.map((c) => (
            <button
              key={c.slug}
              onClick={() => setCat(c.slug)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
                cat === c.slug
                  ? "bg-[color:var(--primary-cyan)] text-[var(--bg-primary)]"
                  : "bg-[var(--bg-card)] border border-[var(--glass-border)] text-[var(--text-secondary)] hover:border-[color:var(--primary-cyan)]/40 hover:text-white"
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>

        {outras.length === 0 ? (
          <p className="text-[var(--text-muted)] text-sm py-16 text-center">Nenhuma notícia nesta categoria ainda.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {outras.map((n) => (
              <NewsCardPequeno key={n.slug} n={n} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
