import { createServerFn } from "@tanstack/react-start";
import { sql } from "./db";
import { getSnapshotCategories, getSnapshotNews, hasContentSnapshot } from "./content-snapshot";\nimport { buscarNoticiaMarkdown, listarNoticiasMarkdown } from "./noticias-markdown";

export const getNoticias = createServerFn({ method: "GET" }).handler(async () => {
  if (hasContentSnapshot()) return getSnapshotNews().slice(0, 20) as never;

  try {
    return await sql`
      SELECT n.id, n.titulo, n.slug, n.resumo, n.meta_title, n.meta_description, n.imagem_alt, n.destaque, n.fonte,
             n.data_publicacao, n.tempo_leitura,
             c.nome as categoria_nome, c.slug as categoria_slug, c.cor as categoria_cor,
             i.url as cover_image
      FROM noticias n
      LEFT JOIN categorias c ON n.categoria_id = c.id
      LEFT JOIN imagens i ON i.noticia_id = n.id AND i.principal = true
      WHERE n.status = 'publicado'
      ORDER BY n.data_publicacao DESC
      LIMIT 20
    `;
  } catch (error) {
    console.error("Falha ao consultar notícias; usando snapshot persistente:", error);
    return getSnapshotNews().length ? (getSnapshotNews().slice(0, 20) as never) : (listarNoticiasMarkdown().slice(0, 20) as never);
  }
});

export const getCategorias = createServerFn({ method: "GET" }).handler(async () => {
  if (hasContentSnapshot()) {
    return getSnapshotCategories().map(({ id, nome, slug, cor }) => ({
      id,
      nome,
      slug,
      cor,
    })) as never;
  }

  try {
    return await sql`SELECT id, nome, slug, cor FROM categorias WHERE ativo = true ORDER BY nome`;
  } catch (error) {
    console.error("Falha ao consultar categorias; usando snapshot persistente:", error);
    return getSnapshotCategories().map(({ id, nome, slug, cor }) => ({
      id,
      nome,
      slug,
      cor,
    })) as never;
  }
});

export const getNoticiaPorSlug = createServerFn({ method: "GET" })
  .validator((slug: string) => slug.trim().slice(0, 180))
  .handler(async ({ data: slug }) => {
    if (hasContentSnapshot()) {
      return (getSnapshotNews().find((item) => item.slug === slug) ?? buscarNoticiaMarkdown(slug)) as never;
    }

    try {
      const rows = await sql`
        SELECT n.*, c.nome as categoria_nome, c.slug as categoria_slug,
               i.url as cover_image
        FROM noticias n
        LEFT JOIN categorias c ON n.categoria_id = c.id
        LEFT JOIN imagens i ON i.noticia_id = n.id AND i.principal = true
        WHERE n.slug = ${slug} AND n.status = 'publicado'
        LIMIT 1
      `;
      return rows[0] ?? buscarNoticiaMarkdown(slug);
    } catch (error) {
      console.error("Falha ao consultar notícia individual; usando snapshot persistente:", error);
      return (getSnapshotNews().find((item) => item.slug === slug) ?? buscarNoticiaMarkdown(slug)) as never;
    }
  });
