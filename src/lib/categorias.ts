import { createServerFn } from "@tanstack/react-start";
import { sql } from "./db";
import {
  buildCategoryLikePattern,
  CATEGORY_FETCH_SIZE,
  normalizeCategoryOffset,
  normalizeCategoryQuery,
  splitCategoryPage,
} from "./query-pagination";

export const getCategoriaPorSlug = createServerFn({ method: "GET" })
  .validator((slug: string) => slug)
  .handler(async ({ data: slug }) => {
    const rows = await sql`
      SELECT id, nome, slug, descricao, cor, parent_id
      FROM categorias
      WHERE slug = ${slug} AND ativo = true
        AND slug <> 'teorias-sob-investigacao'
      LIMIT 1
    `;
    return rows[0] ?? null;
  });

export const getSubcategorias = createServerFn({ method: "GET" })
  .validator((categoriaId: number) => categoriaId)
  .handler(async ({ data: categoriaId }) => {
    const rows = await sql`
      SELECT id, nome, slug, descricao, cor
      FROM categorias
      WHERE parent_id = ${categoriaId} AND ativo = true
        AND slug <> 'teorias-sob-investigacao'
      ORDER BY nome
    `;
    return rows;
  });

export const getArtigosPorCategoria = createServerFn({ method: "GET" })
  .validator(
    (input: { categoriaId: number; incluirFilhas?: boolean; offset?: number; query?: string }) => ({
      categoriaId: Math.max(0, Math.trunc(Number(input.categoriaId) || 0)),
      incluirFilhas: Boolean(input.incluirFilhas),
      offset: Number.isFinite(Number(input.offset))
        ? Math.max(0, Math.trunc(Number(input.offset)))
        : 0,
      query: String(input.query ?? "")
        .trim()
        .slice(0, 100),
    }),
  )
  .handler(async ({ data }) => {
    if (!data.categoriaId) return { artigos: [], hasMore: false };
    const term = buildCategoryLikePattern(data.query);
    const rows = await sql`
      SELECT
        a.id, a.titulo, a.slug, a.resumo, a.tempo_leitura, a.data_publicacao, a.imagem_url, a.editoria_destaque,
        c.nome AS categoria, c.slug AS categoria_slug
      FROM artigos a
      JOIN categorias c ON c.id = a.categoria_id
      WHERE a.status = 'publicado'
        AND (
          a.categoria_id = ${data.categoriaId}
          OR (${data.incluirFilhas} AND c.parent_id = ${data.categoriaId})
        )
        AND (
          ${data.query} = ''
          OR a.titulo ILIKE ${term}
          OR COALESCE(a.resumo, '') ILIKE ${term}
          OR c.nome ILIKE ${term}
        )
      ORDER BY a.data_publicacao DESC, a.id DESC
      LIMIT ${CATEGORY_FETCH_SIZE} OFFSET ${data.offset}
    `;
    const page = splitCategoryPage(rows);
    return { artigos: page.items, hasMore: page.hasMore };
  });

export const getNoticiasPorCategoria = createServerFn({ method: "GET" })
  .validator(
    (input: { categoriaId: number; incluirFilhas?: boolean; offset?: number; query?: string }) => ({
      categoriaId: Math.max(0, Math.trunc(Number(input.categoriaId) || 0)),
      incluirFilhas: Boolean(input.incluirFilhas),
      offset: Number.isFinite(Number(input.offset))
        ? Math.max(0, Math.trunc(Number(input.offset)))
        : 0,
      query: String(input.query ?? "")
        .trim()
        .slice(0, 100),
    }),
  )
  .handler(async ({ data }) => {
    if (!data.categoriaId) return { noticias: [], hasMore: false };
    const term = `%${data.query.replace(/[\\%_]/g, "\\$&")}%`;
    const rows = await sql`
      SELECT n.id, n.titulo, n.slug, n.resumo, n.destaque, n.fonte,
             n.data_publicacao, n.tempo_leitura,
             c.nome as categoria_nome, c.slug as categoria_slug, c.cor as categoria_cor,
             i.url as cover_image
      FROM noticias n
      JOIN categorias c ON c.id = n.categoria_id
      LEFT JOIN imagens i ON i.noticia_id = n.id AND i.principal = true
      WHERE n.status = 'publicado'
        AND (
          n.categoria_id = ${data.categoriaId}
          OR (${data.incluirFilhas} AND c.parent_id = ${data.categoriaId})
        )
        AND (
          ${data.query} = ''
          OR n.titulo ILIKE ${term}
          OR COALESCE(n.resumo, '') ILIKE ${term}
          OR COALESCE(n.fonte, '') ILIKE ${term}
          OR c.nome ILIKE ${term}
        )
      ORDER BY n.data_publicacao DESC, n.id DESC
      LIMIT ${CATEGORY_FETCH_SIZE} OFFSET ${data.offset}
    `;
    const page = splitCategoryPage(rows);
    return { noticias: page.items, hasMore: page.hasMore };
  });

export const getCategoriasComFilhas = createServerFn({ method: "GET" }).handler(async () => {
  const raizes = await sql`
    SELECT id, nome, slug, cor
    FROM categorias
    WHERE parent_id IS NULL AND ativo = true
    ORDER BY nome
  `;

  const todasFilhas = await sql`
    SELECT id, nome, slug, parent_id
    FROM categorias
    WHERE parent_id IS NOT NULL AND ativo = true
      AND slug <> 'teorias-sob-investigacao'
  `;

  const raizRows = raizes as Array<{
    id: number;
    nome: string;
    slug: string;
    cor: string | null;
  }>;
  const filhaRows = todasFilhas as Array<{
    id: number;
    nome: string;
    slug: string;
    parent_id: number;
  }>;

  return raizRows.map((r) => {
    const filhos = filhaRows.filter((f) => f.parent_id === r.id);
    return {
      ...r,
      filhosIds: [r.id, ...filhos.map((f) => f.id)],
      filhos,
    };
  });
});

export const pesquisarCategorias = createServerFn({ method: "GET" })
  .validator((query: string) => query.trim().slice(0, 100))
  .handler(async ({ data: query }) => {
    if (query.length < 2) return [];
    const term = `%${query}%`;
    const rows = await sql`
      SELECT c.nome, c.slug, c.descricao, p.nome AS categoria_pai
      FROM categorias c
      LEFT JOIN categorias p ON p.id = c.parent_id
      WHERE c.ativo = true
        AND c.slug <> 'teorias-sob-investigacao'
        AND (
          c.nome ILIKE ${term}
          OR c.slug ILIKE ${term}
          OR COALESCE(c.descricao, '') ILIKE ${term}
          OR COALESCE(p.nome, '') ILIKE ${term}
        )
      ORDER BY (c.parent_id IS NULL) DESC, c.nome
      LIMIT 12
    `;
    return rows.map((row) => ({
      titulo: String(row.nome),
      resumo: row.categoria_pai
        ? `${row.categoria_pai} · ${String(row.descricao ?? "Editorias e conteúdos relacionados.")}`
        : String(row.descricao ?? "Editorias e conteúdos relacionados."),
      url: "/categorias/" + String(row.slug),
    }));
  });
