import { createServerFn } from "@tanstack/react-start";
import { sql } from "@/lib/db";

export const SUBCATEGORIAS_INVESTIGACAO = [
  {
    nome: "Submundo Digital",
    slug: "submundo-digital",
    descricao:
      "Análises documentadas sobre ecossistemas digitais obscuros, riscos e infraestrutura pública.",
  },
  {
    nome: "Arquivos Ocultos",
    slug: "arquivos-ocultos",
    descricao:
      "Documentos, registros históricos e evidências digitais recuperadas de fontes públicas.",
  },
  {
    nome: "Laboratório Hacker",
    slug: "laboratorio-hacker",
    descricao:
      "Pesquisa técnica, segurança, vulnerabilidades e experimentos em ambientes autorizados.",
  },
  {
    nome: "Fronteiras da Tecnologia",
    slug: "fronteiras-da-tecnologia",
    descricao: "Investigações sobre tecnologias emergentes, impactos e limites técnicos.",
  },
] as const;

export const getInvestigacoes = createServerFn({ method: "GET" })
  .validator((value: { limit?: number; offset?: number; subcategoria?: string; query?: string }) => {
    const limit = Number(value.limit ?? 12);
    const offset = Number(value.offset ?? 0);

    return {
      limit: Number.isFinite(limit) ? Math.min(Math.max(Math.trunc(limit), 1), 30) : 12,
      offset: Number.isFinite(offset) ? Math.max(Math.trunc(offset), 0) : 0,
      subcategoria:
        typeof value.subcategoria === "string" ? value.subcategoria.slice(0, 80) || null : null,
      query: typeof value.query === "string" ? value.query.trim().slice(0, 100) : "",
    };
  })
  .handler(async ({ data }) => {
    const term = `%${data.query.replace(/[\\%_]/g, "\\\\    const rows = await sql`
      SELECT
        a.id,")}%`;
    const rows = await sql`
      SELECT
        a.id,
        a.titulo,
        a.slug,
        a.resumo,
        a.subtitulo,
        a.data_publicacao,
        a.atualizado_em,
        a.tempo_leitura,
        a.imagem_url,
        a.imagem_alt,
        a.editoria_destaque,
        c.nome AS subcategoria,
        c.slug AS subcategoria_slug
      FROM artigos a
      JOIN categorias c ON c.id = a.categoria_id
      JOIN categorias p ON p.id = c.parent_id
      WHERE a.status = 'publicado'
        AND p.slug = 'investigacao-digital'
        AND (${data.subcategoria}::text IS NULL OR c.slug = ${data.subcategoria})
        AND (
          ${data.query} = ''
          OR a.titulo ILIKE ${term}
          OR a.resumo ILIKE ${term}
          OR a.conteudo_md ILIKE ${term}
          OR c.nome ILIKE ${term}
        )
      ORDER BY a.editoria_destaque DESC, a.data_publicacao DESC, a.id DESC
      LIMIT ${data.limit} OFFSET ${data.offset}
    `;

    return rows.map((row) => ({
      id: Number(row.id),
      titulo: String(row.titulo),
      slug: String(row.slug),
      resumo: String(row.resumo),
      subtitulo: row.subtitulo == null ? null : String(row.subtitulo),
      data_publicacao: row.data_publicacao as string | Date,
      atualizado_em: row.atualizado_em as string | Date | null,
      tempo_leitura: row.tempo_leitura == null ? null : String(row.tempo_leitura),
      imagem_url: row.imagem_url == null ? null : String(row.imagem_url),
      imagem_alt: row.imagem_alt == null ? null : String(row.imagem_alt),
      editoria_destaque: Boolean(row.editoria_destaque),
      subcategoria: String(row.subcategoria),
      subcategoria_slug: String(row.subcategoria_slug),
    }));
  });

export const getInvestigacaoPorSlug = createServerFn({ method: "GET" })
  .validator((slug: string) => slug.trim().slice(0, 180))
  .handler(async ({ data: slug }) => {
    const rows = await sql`
      SELECT
        a.id,
        a.titulo,
        a.slug,
        a.resumo,
        a.subtitulo,
        a.conteudo_md,
        a.data_publicacao,
        a.atualizado_em,
        a.tempo_leitura,
        a.imagem_url,
        a.imagem_alt,
        a.editoria_destaque,
        a.fontes,
        a.evidencias,
        c.nome AS subcategoria,
        c.slug AS subcategoria_slug
      FROM artigos a
      JOIN categorias c ON c.id = a.categoria_id
      JOIN categorias p ON p.id = c.parent_id
      WHERE a.status = 'publicado'
        AND p.slug = 'investigacao-digital'
        AND a.slug = ${slug}
      LIMIT 1
    `;

    return rows[0] ?? null;
  });

export const pesquisarInvestigacoes = createServerFn({ method: "GET" })
  .validator((query: string) => query.trim().slice(0, 100))
  .handler(async ({ data: query }) => {
    if (query.length < 2) return [];

    const term = `%${query.replace(/[\\%_]/g, "\\$&")}%`;
    const rows = await sql`
      SELECT a.titulo, a.resumo, a.slug, c.nome AS subcategoria
      FROM artigos a
      JOIN categorias c ON c.id = a.categoria_id
      JOIN categorias p ON p.id = c.parent_id
      WHERE a.status = 'publicado'
        AND p.slug = 'investigacao-digital'
        AND (
          a.titulo ILIKE ${term}
          OR a.resumo ILIKE ${term}
          OR a.conteudo_md ILIKE ${term}
          OR c.nome ILIKE ${term}
        )
      ORDER BY a.editoria_destaque DESC, a.data_publicacao DESC
      LIMIT 8
    `;

    return rows.map((row) => ({
      titulo: String(row.titulo),
      resumo: String(row.resumo),
      url: "/investigacao-digital/" + String(row.slug),
      subcategoria: String(row.subcategoria),
    }));
  });
