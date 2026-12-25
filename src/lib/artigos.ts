import { createServerFn } from "@tanstack/react-start";
import { marked } from "marked";
import { sql } from "./db";

type ArtigoPorSlugRow = {
  id: number;
  titulo: string;
  slug: string;
  resumo: string;
  conteudo_md: string | null;
  tempo_leitura: string | null;
  data_publicacao: Date | string;
  atualizado_em: Date | string | null;
  categoria_id: number;
  imagem_url: string | null;
  imagem_alt: string | null;
  imagem_fonte: string | null;
  imagem_autor: string | null;
  imagem_link: string | null;
  categoria: string;
  categoria_slug: string;
  categoria_pai: string | null;
  categoria_pai_slug: string | null;
};

export const getArtigos = createServerFn({ method: "GET" }).handler(async () => {
  return sql`
    SELECT
      a.id, a.titulo, a.slug, a.resumo, a.tempo_leitura, a.data_publicacao,
      a.imagem_url, a.imagem_alt, a.editoria_destaque, a.atualizado_em,
      a.categoria_id, c.nome AS categoria, c.slug AS categoria_slug
    FROM artigos a
    JOIN categorias c ON c.id = a.categoria_id
    WHERE a.status = 'publicado'
      AND NOT EXISTS (
        SELECT 1 FROM categorias p
        WHERE p.id = c.parent_id AND p.slug = 'investigacao-digital'
      )
    ORDER BY a.editoria_destaque DESC, a.data_publicacao DESC, a.id DESC
    LIMIT 120
  `;
});

export const getArtigoPorSlug = createServerFn({ method: "GET" })
  .validator((slug: string) => slug.trim().slice(0, 180))
  .handler(async ({ data: slug }) => {
    const rows = await sql`
      SELECT
        a.id, a.titulo, a.slug, a.resumo, a.conteudo_md,
        a.tempo_leitura, a.data_publicacao, a.atualizado_em,
        a.categoria_id, a.imagem_url, a.imagem_alt, a.imagem_fonte,
        a.imagem_autor, a.imagem_link,
        c.nome AS categoria,
        c.slug AS categoria_slug,
        p.nome AS categoria_pai,
        p.slug AS categoria_pai_slug
      FROM artigos a
      JOIN categorias c ON c.id = a.categoria_id
      LEFT JOIN categorias p ON p.id = c.parent_id
      WHERE a.slug = ${slug} AND a.status = 'publicado'
      LIMIT 1
    `;
    const row = rows[0] as ArtigoPorSlugRow | undefined;
    if (!row) return null;

    return {
      ...row,
      conteudo_html: marked.parse(String(row.conteudo_md ?? ""), {
        async: false,
      }) as string,
    };
  });

export const getArtigosRelacionados = createServerFn({ method: "GET" })
  .validator((data: { categoriaId: number; slug: string }) => ({
    categoriaId: Math.max(0, Math.trunc(Number(data.categoriaId) || 0)),
    slug: String(data.slug ?? "")
      .trim()
      .slice(0, 180),
  }))
  .handler(async ({ data }) => {
    if (!data.categoriaId || !data.slug) return [];
    return sql`
      SELECT a.id, a.titulo, a.slug, a.resumo, a.imagem_url, a.data_publicacao,
             a.tempo_leitura, c.nome AS categoria
      FROM artigos a
      JOIN categorias c ON c.id = a.categoria_id
      WHERE a.status = 'publicado'
        AND a.categoria_id = ${data.categoriaId}
        AND a.slug <> ${data.slug}
      ORDER BY a.editoria_destaque DESC, a.data_publicacao DESC
      LIMIT 3
    `;
  });
