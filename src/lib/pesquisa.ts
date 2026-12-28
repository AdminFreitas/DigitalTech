import { createServerFn } from "@tanstack/react-start";
import { sql } from "@/lib/db";
import { listarArtigosParaBusca } from "@/lib/content";
import { FERRAMENTAS } from "@/lib/ferramentas-lista";
import {
  getSnapshotArticles,
  getSnapshotNews,
  getSnapshotRadar,
  hasContentSnapshot,
  snapshotMatches,
} from "@/lib/content-snapshot";

export type TipoResultado = "Artigo" | "Ferramenta" | "Notícia" | "Radar Tech";

export interface ResultadoBusca {
  tipo: TipoResultado;
  titulo: string;
  resumo: string;
  url: string;
}

function normalizar(s: string): string {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

function pontuar(campos: string[], termos: string[]): number {
  const valores = campos.map(normalizar);
  let total = 0;

  for (const termo of termos) {
    for (const [index, valor] of valores.entries()) {
      if (valor.includes(termo)) {
        total += index === 0 ? 5 : index === 1 ? 2 : 1;
      }
    }
  }

  return total;
}

/**
 * Pesquisa nos artigos Markdown versionados no site (incluindo o corpo integral)
 * e no catálogo de ferramentas. Conteúdo editorial publicado no Neon é consultado
 * pelas funções de servidor abaixo.
 */
export function pesquisar(texto: string, limite = 8): ResultadoBusca[] {
  const termos = normalizar(texto).split(/\s+/).filter(Boolean);
  if (termos.length === 0) return [];

  const candidatos: (ResultadoBusca & { pontos: number })[] = [];

  for (const artigo of listarArtigosParaBusca()) {
    const pontos = pontuar([artigo.title, artigo.excerpt, artigo.category, artigo.content], termos);
    if (pontos > 0) {
      candidatos.push({
        tipo: "Artigo",
        titulo: artigo.title,
        resumo: artigo.excerpt,
        url: `/artigos/${artigo.slug}`,
        pontos,
      });
    }
  }

  for (const ferramenta of FERRAMENTAS) {
    const pontos = pontuar([ferramenta.name, ferramenta.desc], termos);
    if (pontos > 0) {
      candidatos.push({
        tipo: "Ferramenta",
        titulo: ferramenta.name,
        resumo: ferramenta.desc,
        url: ferramenta.to,
        pontos,
      });
    }
  }

  return candidatos
    .sort((a, b) => b.pontos - a.pontos)
    .slice(0, Math.max(1, limite))
    .map(({ pontos: _pontos, ...resultado }) => resultado);
}

const ACENTOS = "áàâãäéèêëíìîïóòôõöúùûüç";
const SEM_ACENTOS = "aaaaaeeeeiiiiooooouuuuc";

/** Pesquisa o corpo integral dos artigos efetivamente publicados no Neon. */
export const pesquisarArtigosBanco = createServerFn({ method: "GET" })
  .validator((query: string) => query.trim().slice(0, 120))
  .handler(async ({ data: query }) => {
    const termos = normalizar(query).split(/\s+/).filter(Boolean);
    if (termos.length === 0) return [];
    const fromSnapshot = () =>
      getSnapshotArticles()
        .filter((item) =>
          snapshotMatches(query, [
            item.titulo,
            item.resumo,
            item.categoria,
            item.conteudo_md,
            item.conteudo_html,
          ]),
        )
        .slice(0, 12)
        .map((item) => ({
          tipo: "Artigo" as const,
          titulo: item.titulo,
          resumo: item.resumo,
          url: "/artigos/" + item.slug,
        }));
    if (hasContentSnapshot()) return fromSnapshot();

    try {
      const rows = await sql`
        SELECT
          a.slug,
          a.titulo,
          a.resumo,
          c.nome AS categoria,
          a.data_publicacao,
          (
            SELECT COUNT(*)
            FROM unnest(${termos}::text[]) AS t(termo)
            WHERE translate(lower(COALESCE(a.titulo, '')), ${ACENTOS}, ${SEM_ACENTOS})
              LIKE '%' || termo || '%'
          ) AS relevancia
        FROM artigos a
        LEFT JOIN categorias c ON c.id = a.categoria_id
        WHERE a.status = 'publicado'
          AND NOT EXISTS (
            SELECT 1
            FROM unnest(${termos}::text[]) AS t(termo)
            WHERE translate(lower(concat_ws(' ',
              a.titulo,
              a.resumo,
              a.conteudo_md,
              regexp_replace(COALESCE(a.conteudo_html, ''), '<[^>]*>', ' ', 'g'),
              c.nome
            )), ${ACENTOS}, ${SEM_ACENTOS}) NOT LIKE '%' || termo || '%'
          )
        ORDER BY relevancia DESC, a.data_publicacao DESC
        LIMIT 12
      `;

      return rows.map((row) => ({
        tipo: "Artigo" as const,
        titulo: String(row.titulo ?? ""),
        resumo: String(row.resumo ?? ""),
        url: "/artigos/" + String(row.slug ?? ""),
      }));
    } catch (error) {
      console.error("Falha na pesquisa de artigos publicados; usando snapshot persistente:", error);
      return fromSnapshot();
    }
  });

/** Pesquisa título, resumo e corpo integral das notícias publicadas no Neon. */
export const pesquisarNoticiasBanco = createServerFn({ method: "GET" })
  .validator((query: string) => query.trim().slice(0, 120))
  .handler(async ({ data: query }) => {
    const termos = normalizar(query).split(/\s+/).filter(Boolean);
    if (termos.length === 0) return [];
    const fromSnapshot = () =>
      getSnapshotNews()
        .filter((item) =>
          snapshotMatches(query, [
            item.titulo,
            item.resumo,
            item.categoria_nome,
            item.conteudo_md,
            item.conteudo_html,
            item.fonte,
          ]),
        )
        .slice(0, 12)
        .map((item) => ({
          tipo: "Notícia" as const,
          titulo: item.titulo,
          resumo: item.resumo,
          url: "/noticias/" + item.slug,
        }));
    if (hasContentSnapshot()) return fromSnapshot();

    try {
      const rows = await sql`
        SELECT
          n.slug,
          n.titulo,
          n.resumo,
          n.data_publicacao,
          (
            SELECT COUNT(*)
            FROM unnest(${termos}::text[]) AS t(termo)
            WHERE translate(lower(COALESCE(n.titulo, '')), ${ACENTOS}, ${SEM_ACENTOS})
              LIKE '%' || termo || '%'
          ) AS relevancia
        FROM noticias n
        LEFT JOIN categorias c ON c.id = n.categoria_id
        WHERE n.status = 'publicado'
          AND NOT EXISTS (
            SELECT 1
            FROM unnest(${termos}::text[]) AS t(termo)
            WHERE translate(lower(concat_ws(' ',
              n.titulo,
              n.resumo,
              n.conteudo_md,
              regexp_replace(COALESCE(n.conteudo_html, ''), '<[^>]*>', ' ', 'g'),
              c.nome
            )), ${ACENTOS}, ${SEM_ACENTOS}) NOT LIKE '%' || termo || '%'
          )
        ORDER BY relevancia DESC, n.data_publicacao DESC
        LIMIT 12
      `;

      return rows.map((row) => ({
        tipo: "Notícia" as const,
        titulo: String(row.titulo ?? ""),
        resumo: String(row.resumo ?? ""),
        url: "/noticias/" + String(row.slug ?? ""),
      }));
    } catch (error) {
      console.error(
        "Falha na pesquisa de notícias publicadas; usando snapshot persistente:",
        error,
      );
      return fromSnapshot();
    }
  });

/** Pesquisa atualizações públicas do Radar no servidor, respeitando o status editorial. */
export const pesquisarRadar = createServerFn({ method: "GET" })
  .validator((query: string) => query.trim().slice(0, 120))
  .handler(async ({ data: query }) => {
    const termos = normalizar(query).split(/\s+/).filter(Boolean);
    if (termos.length === 0) return [];
    const fromSnapshot = () =>
      getSnapshotRadar()
        .filter((item) =>
          snapshotMatches(query, [
            item.title,
            item.resumo,
            item.categoria,
            item.topic,
            item.descricao,
          ]),
        )
        .slice(0, 8)
        .map((item) => ({
          tipo: "Radar Tech" as const,
          titulo: item.title,
          resumo: item.resumo,
          url: "/radar-tech/" + item.id,
        }));
    if (hasContentSnapshot()) return fromSnapshot();

    try {
      const rows = await sql`
        SELECT id::text AS id, title, resumo
        FROM radar_updates
        WHERE status = 'aprovado'
          AND NOT EXISTS (
            SELECT 1
            FROM unnest(${termos}::text[]) AS t(termo)
            WHERE translate(
              lower(concat_ws(' ', title, resumo, categoria, topic, descricao)),
              ${ACENTOS},
              ${SEM_ACENTOS}
            ) NOT LIKE '%' || termo || '%'
          )
        ORDER BY data_atualizacao DESC, id DESC
        LIMIT 8
      `;

      return rows.map((row) => ({
        tipo: "Radar Tech" as const,
        titulo: String(row.title ?? ""),
        resumo: String(row.resumo ?? ""),
        url: "/radar-tech/" + row.id,
      }));
    } catch (error) {
      console.error("Falha na pesquisa do Radar Tech; usando snapshot persistente:", error);
      return fromSnapshot();
    }
  });
