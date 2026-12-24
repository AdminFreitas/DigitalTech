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
    nome: "Teorias sob Investigação",
    slug: "teorias-sob-investigacao",
    descricao: "Hipóteses examinadas criticamente e separadas de fatos comprovados.",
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
  .validator((value: { limit?: number; offset?: number; subcategoria?: string }) => ({
    limit: Math.min(Math.max(Number(value.limit ?? 12), 1), 30),
    offset: Math.max(Number(value.offset ?? 0), 0),
    subcategoria: value.subcategoria?.slice(0, 80) || null,
  }))
  .handler(async ({ data }) => {
    return await sql`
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
      ORDER BY a.editoria_destaque DESC, a.data_publicacao DESC, a.id DESC
      LIMIT ${data.limit} OFFSET ${data.offset}
    `;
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
