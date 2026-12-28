import { createServerFn } from "@tanstack/react-start";
import { sql } from "./db";
import { getSnapshotArticles } from "./content-snapshot";

export const getArtigos = createServerFn({ method: "GET" }).handler(async () => {
  try {
    return await sql`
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
  } catch (error) {
    console.error("Falha ao consultar artigos; usando snapshot persistente:", error);
    return getSnapshotArticles()
      .filter((item) => item.categoria_pai_slug !== "investigacao-digital")
      .slice(0, 120)
      .map((item) => ({
        id: item.id,
        titulo: item.titulo,
        slug: item.slug,
        resumo: item.resumo,
        tempo_leitura: item.tempo_leitura,
        data_publicacao: item.data_publicacao,
        imagem_url: item.imagem_url,
        imagem_alt: item.imagem_alt,
        editoria_destaque: item.editoria_destaque,
        atualizado_em: item.atualizado_em,
        categoria_id: item.categoria_id,
        categoria: item.categoria,
        categoria_slug: item.categoria_slug,
      })) as never;
  }
});

export const getArtigoPorSlug = createServerFn({ method: "GET" })
  .validator((slug: string) => slug.trim().slice(0, 180))
  .handler(async ({ data: slug }) => {
    try {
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
    } catch (error) {
      console.error("Falha ao consultar artigo individual; usando snapshot persistente:", error);
      return (getSnapshotArticles().find((item) => item.slug === slug) ?? null) as never;
    }
  });

export const getArtigosRelacionados = createServerFn({ method: "GET" })
  .validator((data: { categoriaId: number; slug: string }) => ({
    categoriaId: Math.max(0, Math.trunc(Number(data.categoriaId) || 0)),
    slug: String(data.slug ?? "").trim().slice(0, 180),
  }))
  .handler(async ({ data }) => {
    if (!data.categoriaId || !data.slug) return [];
    try {
      return await sql`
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
    } catch (error) {
      console.error("Falha ao consultar artigos relacionados; usando snapshot persistente:", error);
      return getSnapshotArticles()
        .filter((item) => Number(item.categoria_id) === data.categoriaId && item.slug !== data.slug)
        .sort((a, b) => Number(Boolean(b.editoria_destaque)) - Number(Boolean(a.editoria_destaque)) ||
          new Date(b.data_publicacao).getTime() - new Date(a.data_publicacao).getTime())
        .slice(0, 3)
        .map((item) => ({
          id: item.id, titulo: item.titulo, slug: item.slug, resumo: item.resumo,
          imagem_url: item.imagem_url, data_publicacao: item.data_publicacao,
          tempo_leitura: item.tempo_leitura, categoria: item.categoria,
        })) as never;
    }
  });
