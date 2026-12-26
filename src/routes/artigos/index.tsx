/* eslint-disable prettier/prettier */

import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { formatarData } from "@/lib/content";
import { getArtigos } from "@/lib/artigos";
import { getCategoriasComFilhas } from "@/lib/categorias";
import { EditorialHighlights } from "@/components/editorial/EditorialHighlights";
import { EditorialSearch } from "@/components/editorial/EditorialSearch";

export const Route = createFileRoute("/artigos/")({
  head: () => ({
    meta: [
      { title: "Artigos — DigitalTech" },
      { name: "description", content: "Análises, tutoriais e conteúdo aprofundado sobre inteligência artificial, programação, dados e segurança digital." },
      { property: "og:type", content: "website" },
      { property: "og:title", content: "Artigos — DigitalTech" },
      { property: "og:description", content: "Conhecimento técnico organizado por editorias." },
      { property: "og:url", content: "https://www.digitaltech.digital/artigos" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "https://www.digitaltech.digital/artigos" }],
  }),
  loader: async () => {
    const [rows, roots] = await Promise.all([getArtigos(), getCategoriasComFilhas()]);
    return {
      artigos: rows.map((row) => ({
        id: row.id,
        slug: row.slug,
        titulo: row.titulo,
        resumo: row.resumo,
        categoria: row.categoria,
        categoriaSlug: row.categoria_slug,
        categoriaId: row.categoria_id,
        data: row.data_publicacao instanceof Date ? row.data_publicacao.toISOString().slice(0, 10) : String(row.data_publicacao).slice(0, 10),
        leitura: row.tempo_leitura,
        imagem: row.imagem_url,
        destaque: Boolean(row.editoria_destaque),
      })),
      categorias: roots.filter((item: any) => item.slug !== "investigacao-digital").map((item: any) => ({
        slug: item.slug,
        nome: item.nome,
        ids: item.filhosIds,
      })),
    };
  },
  component: ArtigosPage,
});

function ArtigosPage() {
  const { artigos, categorias } = Route.useLoaderData();
  const [categoria, setCategoria] = useState("todas");
  const [busca, setBusca] = useState("");
  const [pagina, setPagina] = useState(1);
  const porPagina = 12;

  const filtrados = useMemo(() => {
    const termo = busca.trim().toLocaleLowerCase("pt-BR");
    const cat = categorias.find((item) => item.slug === categoria);
    return artigos.filter((item) => {
      const categoriaOk = categoria === "todas" || Boolean(cat?.ids.includes(item.categoriaId));
      const buscaOk = !termo || [item.titulo, item.resumo, item.categoria].some((value) => String(value ?? "").toLocaleLowerCase("pt-BR").includes(termo));
      return categoriaOk && buscaOk;
    });
  }, [artigos, busca, categoria, categorias]);

  const destaque = filtrados.find((item) => item.destaque) ?? filtrados[0];
  const secundarias = filtrados.filter((item) => item.id !== destaque?.id).slice(0, 3);
  const idsHero = new Set([destaque?.id, ...secundarias.map((item) => item.id)]);
  const demais = filtrados.filter((item) => !idsHero.has(item.id));
  const totalPaginas = Math.max(1, Math.ceil(demais.length / porPagina));
  const paginaAtual = Math.min(pagina, totalPaginas);
  const visiveis = demais.slice((paginaAtual - 1) * porPagina, paginaAtual * porPagina);

  return (
    <main className="min-h-screen bg-[var(--bg-primary)] pb-24 text-[var(--text-primary)]">
      <div className="mx-auto max-w-6xl">
        <EditorialHighlights
          label="Artigos em destaque"
          featured={destaque ? {
            href: `/artigos/${destaque.slug}`,
            title: destaque.titulo,
            category: destaque.categoria,
            image: destaque.imagem,
            summary: destaque.resumo,
            meta: [formatarData(destaque.data), destaque.leitura ? `${destaque.leitura} min de leitura` : ""].filter(Boolean).join(" · "),
          } : null}
          secondary={secundarias.map((item) => ({
            href: `/artigos/${item.slug}`,
            title: item.titulo,
            category: item.categoria,
            image: item.imagem,
            summary: item.resumo,
            meta: formatarData(item.data),
          }))}
        />

        <header className="border-b border-[var(--glass-border)] px-4 pb-7 pt-8 md:px-6 md:pt-10">
          <p className="text-[10px] font-bold uppercase tracking-[.24em] text-[var(--primary-cyan)]">Biblioteca editorial</p>
          <div className="mt-3 flex flex-wrap items-end justify-between gap-5">
            <div><h1 className="font-display text-4xl font-bold md:text-5xl">Artigos</h1><p className="mt-3 max-w-2xl text-sm leading-6 text-[var(--text-secondary)] md:text-base">Guias, análises e explicações para entender a tecnologia além das manchetes.</p></div>
            <span className="text-xs text-[var(--text-muted)]">{filtrados.length} publicação(ões)</span>
          </div>
          <div className="mt-6 grid gap-3 md:grid-cols-[minmax(0,1fr)_auto]">
<EditorialSearch
              value={busca}
              onChange={(value) => { setBusca(value); setPagina(1); }}
              placeholder="Buscar por título, assunto ou resumo..."
              label="Pesquisar artigos"
            />
            <select value={categoria} onChange={(event) => { setCategoria(event.target.value); setPagina(1); }} className="rounded-xl border border-[var(--glass-border)] bg-[var(--bg-card)] px-4 py-3 text-sm text-white outline-none focus:border-[var(--primary-cyan)]"><option value="todas">Todas as editorias</option>{categorias.map((item) => <option key={item.slug} value={item.slug}>{item.nome}</option>)}</select>
          </div>
          <nav aria-label="Editorias" className="mt-4 flex flex-wrap gap-2"><Link to="/categorias/$categoria" params={{ categoria: "investigacao-digital" }} className="rounded-full border border-violet-300/30 bg-violet-300/10 px-3 py-1.5 text-xs text-violet-200 hover:bg-violet-300/20">Investigação Digital</Link>{categorias.map((item) => <Link key={item.slug} to="/categorias/$categoria" params={{ categoria: item.slug }} className="rounded-full border border-[var(--glass-border)] px-3 py-1.5 text-xs text-[var(--text-secondary)] hover:border-[var(--primary-cyan)]/50 hover:text-white">{item.nome}</Link>)}</nav>
        </header>

        <section className="px-4 pt-9 md:px-6">
          <div className="mb-5 flex items-end justify-between"><div><p className="text-[10px] font-bold uppercase tracking-[.2em] text-[var(--primary-cyan)]">Arquivo</p><h2 className="mt-2 font-display text-2xl font-bold">Publicações recentes</h2></div><span className="text-xs text-[var(--text-muted)]">{demais.length} artigos</span></div>
          {visiveis.length ? <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{visiveis.map((item) => <Link key={item.id} to="/artigos/$slug" params={{ slug: item.slug }} className="group overflow-hidden rounded-2xl border border-[var(--glass-border)] bg-[var(--bg-card)] transition hover:-translate-y-1 hover:border-[var(--primary-cyan)]/45"><div className="aspect-[16/9] overflow-hidden bg-[var(--bg-secondary)]">{item.imagem ? <img src={item.imagem} alt={item.titulo} loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" /> : <div className="h-full w-full bg-[radial-gradient(circle_at_30%_20%,rgba(0,212,255,.16),transparent_55%),#101a2c]" />}</div><div className="p-5"><span className="text-[10px] font-bold uppercase tracking-wider text-[var(--primary-cyan)]">{item.categoria}</span><h3 className="mt-2 line-clamp-2 font-display text-lg font-bold leading-snug group-hover:text-[var(--primary-cyan)]">{item.titulo}</h3><p className="mt-2 line-clamp-3 text-sm leading-6 text-[var(--text-secondary)]">{item.resumo}</p><div className="mt-4 flex gap-3 text-[11px] text-[var(--text-muted)]"><time dateTime={item.data}>{formatarData(item.data)}</time>{item.leitura ? <span>{item.leitura} min de leitura</span> : null}</div></div></Link>)}</div> : <p className="rounded-2xl border border-[var(--glass-border)] p-8 text-sm text-[var(--text-secondary)]">{busca || categoria !== "todas" ? "Nenhum artigo corresponde aos filtros selecionados." : "Nenhum artigo publicado ainda."}</p>}
          {totalPaginas > 1 ? <nav aria-label="Paginação dos artigos" className="mt-9 flex items-center justify-center gap-3"><button disabled={paginaAtual <= 1} onClick={() => setPagina((value) => Math.max(1, value - 1))} className="rounded-lg border border-[var(--glass-border)] px-4 py-2 text-sm disabled:opacity-40">Anterior</button><span className="text-xs text-[var(--text-muted)]">{paginaAtual} / {totalPaginas}</span><button disabled={paginaAtual >= totalPaginas} onClick={() => setPagina((value) => Math.min(totalPaginas, value + 1))} className="rounded-lg border border-[var(--glass-border)] px-4 py-2 text-sm disabled:opacity-40">Próxima</button></nav> : null}
        </section>
      </div>
    </main>
  );
}
