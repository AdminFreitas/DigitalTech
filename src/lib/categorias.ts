import { createServerFn } from "@tanstack/react-start";
import { sql } from "./db";
import {
  getSnapshotArticles,
  getSnapshotCategories,
  getSnapshotNews,
  hasContentSnapshot,
  snapshotMatches,
} from "./content-snapshot";

function categoriaSnapshot(slug: string) {
  return getSnapshotCategories().find((item) => item.slug === slug) ?? null;
}

function subcategoriasSnapshot(categoriaId: number) {
  return getSnapshotCategories()
    .filter((item) => Number(item.parent_id) === categoriaId)
    .map(({ id, nome, slug, descricao, cor }) => ({ id, nome, slug, descricao, cor }));
}

function artigosCategoriaSnapshot(slug: string) {
  const categoria = categoriaSnapshot(slug);
  if (!categoria) return { categoria: null, artigos: [] };
  const ids = [Number(categoria.id)];
  if (categoria.parent_id == null) {
    ids.push(
      ...getSnapshotCategories()
        .filter((item) => Number(item.parent_id) === Number(categoria.id))
        .map((item) => Number(item.id)),
    );
  }
  const artigos = getSnapshotArticles()
    .filter((item) => ids.includes(Number(item.categoria_id)))
    .map((item) => ({
      id: item.id,
      titulo: item.titulo,
      slug: item.slug,
      resumo: item.resumo,
      tempo_leitura: item.tempo_leitura,
      data_publicacao: item.data_publicacao,
      imagem_url: item.imagem_url,
      editoria_destaque: item.editoria_destaque,
      categoria: item.categoria,
      categoria_slug: item.categoria_slug,
    }));
  return { categoria, artigos };
}

function noticiasCategoriaSnapshot(slug: string) {
  const categoria = categoriaSnapshot(slug);
  if (!categoria) return { categoria: null, noticias: [] };
  const ids = [Number(categoria.id)];
  if (categoria.parent_id == null) {
    ids.push(
      ...getSnapshotCategories()
        .filter((item) => Number(item.parent_id) === Number(categoria.id))
        .map((item) => Number(item.id)),
    );
  }
  const noticias = getSnapshotNews()
    .filter((item) => ids.includes(Number(item.categoria_id)))
    .map((item) => ({
      id: item.id,
      titulo: item.titulo,
      slug: item.slug,
      resumo: item.resumo,
      destaque: item.destaque,
      fonte: item.fonte,
      data_publicacao: item.data_publicacao,
      tempo_leitura: item.tempo_leitura,
      categoria_nome: item.categoria_nome,
      categoria_slug: item.categoria_slug,
      categoria_cor: item.categoria_cor,
      cover_image: item.cover_image,
    }));
  return { categoria, noticias };
}

function categoriasComFilhasSnapshot() {
  const categories = getSnapshotCategories();
  return categories
    .filter((item) => item.parent_id == null)
    .map((root) => {
      const filhos = categories
        .filter((item) => Number(item.parent_id) === Number(root.id))
        .map(({ id, nome, slug, descricao, cor, parent_id }) => ({
          id,
          nome,
          slug,
          descricao,
          cor,
          parent_id,
        }));
      return {
        ...root,
        filhosIds: [Number(root.id), ...filhos.map((item) => Number(item.id))],
        filhos,
      };
    });
}

function pesquisarCategoriasSnapshot(query: string) {
  return getSnapshotCategories()
    .filter((item) => snapshotMatches(query, [item.nome, item.slug, item.descricao]))
    .slice(0, 12)
    .map((item) => {
      const parent = getSnapshotCategories().find(
        (candidate) => Number(candidate.id) === Number(item.parent_id),
      );
      return {
        titulo: item.nome,
        resumo: parent
          ? `${parent.nome} · ${item.descricao ?? "Editorias e conteúdos relacionados."}`
          : (item.descricao ?? "Editorias e conteúdos relacionados."),
        url: "/categorias/" + item.slug,
      };
    });
}

export const getCategoriaPorSlug = createServerFn({ method: "GET" })
  .validator((slug: string) => slug)
  .handler(async ({ data: slug }) => {
    if (hasContentSnapshot()) return categoriaSnapshot(slug) as never;
    try {
      const rows = await sql`
        SELECT id, nome, slug, descricao, cor, parent_id
        FROM categorias
        WHERE slug = ${slug} AND ativo = true
          AND slug <> 'teorias-sob-investigacao'
        LIMIT 1
      `;
      return rows[0] ?? null;
    } catch (error) {
      console.error("Falha ao consultar categoria; usando snapshot persistente:", error);
      return categoriaSnapshot(slug) as never;
    }
  });

export const getSubcategorias = createServerFn({ method: "GET" })
  .validator((categoriaId: number) => categoriaId)
  .handler(async ({ data: categoriaId }) => {
    if (hasContentSnapshot()) return subcategoriasSnapshot(categoriaId) as never;
    try {
      return await sql`
        SELECT id, nome, slug, descricao, cor
        FROM categorias
        WHERE parent_id = ${categoriaId} AND ativo = true
          AND slug <> 'teorias-sob-investigacao'
        ORDER BY nome
      `;
    } catch (error) {
      console.error("Falha ao consultar subcategorias; usando snapshot persistente:", error);
      return subcategoriasSnapshot(categoriaId) as never;
    }
  });

export const getArtigosPorCategoria = createServerFn({ method: "GET" })
  .validator((slug: string) => slug)
  .handler(async ({ data: slug }) => {
    if (hasContentSnapshot()) return artigosCategoriaSnapshot(slug) as never;
    try {
      const categoriaRows = await sql`
        SELECT id, nome, slug, parent_id
        FROM categorias
        WHERE slug = ${slug} AND ativo = true
        LIMIT 1
      `;
      const categoria = categoriaRows[0];
      if (!categoria) return { categoria: null, artigos: [] };
      let categoriaIds: number[] = [categoria.id];
      if (categoria.parent_id === null) {
        const filhas = await sql`
          SELECT id FROM categorias WHERE parent_id = ${categoria.id} AND ativo = true
            AND slug <> 'teorias-sob-investigacao'
        `;
        categoriaIds = [categoria.id, ...filhas.map((f) => f.id)];
      }
      const artigos = await sql`
        SELECT
          a.id, a.titulo, a.slug, a.resumo, a.tempo_leitura, a.data_publicacao,
          a.imagem_url, a.editoria_destaque, c.nome AS categoria, c.slug AS categoria_slug
        FROM artigos a
        JOIN categorias c ON c.id = a.categoria_id
        WHERE a.status = 'publicado' AND a.categoria_id = ANY(${categoriaIds})
        ORDER BY a.data_publicacao DESC
      `;
      return { categoria, artigos };
    } catch (error) {
      console.error(
        "Falha ao consultar artigos por categoria; usando snapshot persistente:",
        error,
      );
      return artigosCategoriaSnapshot(slug) as never;
    }
  });

export const getNoticiasPorCategoria = createServerFn({ method: "GET" })
  .validator((slug: string) => slug)
  .handler(async ({ data: slug }) => {
    if (hasContentSnapshot()) return noticiasCategoriaSnapshot(slug) as never;
    try {
      const categoriaRows = await sql`
        SELECT id, nome, slug, parent_id
        FROM categorias
        WHERE slug = ${slug} AND ativo = true
        LIMIT 1
      `;
      const categoria = categoriaRows[0];
      if (!categoria) return { categoria: null, noticias: [] };
      let categoriaIds: number[] = [categoria.id];
      if (categoria.parent_id === null) {
        const filhas = await sql`
          SELECT id FROM categorias WHERE parent_id = ${categoria.id} AND ativo = true
        `;
        categoriaIds = [categoria.id, ...filhas.map((f) => f.id)];
      }
      const noticias = await sql`
        SELECT n.id, n.titulo, n.slug, n.resumo, n.destaque, n.fonte,
               n.data_publicacao, n.tempo_leitura,
               c.nome as categoria_nome, c.slug as categoria_slug, c.cor as categoria_cor,
               i.url as cover_image
        FROM noticias n
        LEFT JOIN categorias c ON n.categoria_id = c.id
        LEFT JOIN imagens i ON i.noticia_id = n.id AND i.principal = true
        WHERE n.status = 'publicado' AND n.categoria_id = ANY(${categoriaIds})
        ORDER BY n.data_publicacao DESC
      `;
      return { categoria, noticias };
    } catch (error) {
      console.error(
        "Falha ao consultar notícias por categoria; usando snapshot persistente:",
        error,
      );
      return noticiasCategoriaSnapshot(slug) as never;
    }
  });

export const getCategoriasComFilhas = createServerFn({ method: "GET" }).handler(async () => {
  if (hasContentSnapshot()) return categoriasComFilhasSnapshot() as never;
  try {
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
    return raizRows.map((root) => {
      const filhos = filhaRows.filter((child) => child.parent_id === root.id);
      return { ...root, filhosIds: [root.id, ...filhos.map((child) => child.id)], filhos };
    });
  } catch (error) {
    console.error("Falha ao consultar árvore de categorias; usando snapshot persistente:", error);
    return categoriasComFilhasSnapshot() as never;
  }
});

export const pesquisarCategorias = createServerFn({ method: "GET" })
  .validator((query: string) => query.trim().slice(0, 100))
  .handler(async ({ data: query }) => {
    if (query.length < 2) return [];
    if (hasContentSnapshot()) return pesquisarCategoriasSnapshot(query);
    const term = `%${query}%`;
    try {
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
    } catch (error) {
      console.error("Falha ao pesquisar categorias; usando snapshot persistente:", error);
      return pesquisarCategoriasSnapshot(query);
    }
  });
