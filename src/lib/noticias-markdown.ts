import { marked } from "marked";

const rawFiles = import.meta.glob("../../content/noticias/*.md", {
  query: "?raw",
  import: "default",
  eager: true,
}) as Record<string, string>;

type NewsMarkdownRow = {
  id: string;
  titulo: string;
  slug: string;
  resumo: string;
  meta_title: string;
  meta_description: string;
  fonte: string;
  url_fonte: string;
  data_publicacao: string;
  tempo_leitura: number;
  conteudo_md: string;
  conteudo_html: string;
  categoria_nome: string;
  categoria_slug: string;
  imagem_alt: string;
  cover_image: string;
};

function parse(raw: string) {
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/);
  if (!match) return { meta: {} as Record<string, string>, body: raw.trim() };
  const meta: Record<string, string> = {};
  for (const line of match[1].split("\n")) {
    const index = line.indexOf(":");
    if (index < 0) continue;
    const key = line.slice(0, index).trim();
    const value = line.slice(index + 1).trim().replace(/^["']|["']$/g, "");
    meta[key] = value;
  }
  return { meta, body: match[2].trim() };
}

function toRow(path: string, raw: string): NewsMarkdownRow {
  const slug = path.split("/").pop()!.replace(/\.md$/, "");
  const { meta, body } = parse(raw);
  const title = meta.title || body.match(/^#\s+(.+)$/m)?.[1]?.trim() || slug;
  return {
    id: "markdown-" + slug,
    titulo: title,
    slug: meta.slug || slug,
    resumo: meta.description || meta.excerpt || "",
    meta_title: meta.title || title,
    meta_description: meta.description || meta.excerpt || "",
    fonte: meta.sourceName || meta.source || "",
    url_fonte: meta.sourceUrl || "",
    data_publicacao: meta.date || "",
    tempo_leitura: Number(meta.readTime || 0),
    conteudo_md: body,
    conteudo_html: marked.parse(body, { async: false }) as string,
    categoria_nome: meta.category || "",
    categoria_slug: meta.categorySlug || "",
    imagem_alt: meta.imageAlt || title,
    cover_image: meta.image || "",
  };
}

const noticiasMarkdown = Object.entries(rawFiles).map(([path, raw]) => toRow(path, raw));

export function buscarNoticiaMarkdown(slug: string): NewsMarkdownRow | null {
  return noticiasMarkdown.find((item) => item.slug === slug) ?? null;
}

export function listarNoticiasMarkdown(): NewsMarkdownRow[] {
  return [...noticiasMarkdown].sort((a, b) =>
    b.data_publicacao.localeCompare(a.data_publicacao),
  );
}
