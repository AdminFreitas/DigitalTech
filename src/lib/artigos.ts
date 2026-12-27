import { createServerFn } from "@tanstack/react-start";
import { sql } from "./db";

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
    ORDER BY a.data_publicacao DESC, a.id DESC
    LIMIT 120
  `;
});

export const getArtigoPorSlug = createServerFn({ method: "GET" })
  .validator((slug: string) => slug.trim().slice(0, 180))
  .handler(async ({ data: slug }) => {
    const rows = await sql`
      SELECT
        a.*,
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
    return rows[0] ?? null;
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

/** Seleção enxuta de artigos recentes para os destaques da página inicial. */
export const getArtigosHome = createServerFn({ method: "GET" }).handler(async () => {
  return sql`
    SELECT
      a.id, a.titulo, a.slug, a.resumo, a.tempo_leitura, a.data_publicacao,
      a.imagem_url, a.editoria_destaque, c.nome AS categoria
    FROM artigos a
    JOIN categorias c ON c.id = a.categoria_id
    WHERE a.status = 'publicado'
      AND NOT EXISTS (
        SELECT 1 FROM categorias p
        WHERE p.id = c.parent_id AND p.slug = 'investigacao-digital'
      )
    ORDER BY a.data_publicacao DESC, a.id DESC
    LIMIT 6
  `;
});
