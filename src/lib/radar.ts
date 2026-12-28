import { createServerFn } from "@tanstack/react-start";
import { sql } from "./db";
import type {
  RadarDetailResult,
  RadarListResult,
  RadarUpdateDetail,
  RadarUpdateSummary,
} from "@/types/radar";
import { getSnapshotRadar, hasContentSnapshot, snapshotMatches } from "./content-snapshot";

export const getRadarUpdates = createServerFn({ method: "GET" })
  .validator((input: { limit?: number; offset?: number; query?: string }) => ({
    ...input,
    query: String(input.query ?? "")
      .trim()
      .slice(0, 100),
  }))
  .handler(async ({ data }): Promise<RadarListResult> => {
    const limit = Number.isInteger(data.limit) ? Math.min(Math.max(Number(data.limit), 1), 50) : 12;
    const offset = Number.isInteger(data.offset) ? Math.max(Number(data.offset), 0) : 0;
    const term = `%${data.query ?? ""}%`;
    const fromSnapshot = (): RadarListResult => {
      const items = getSnapshotRadar()
        .filter((item) =>
          snapshotMatches(data.query ?? "", [item.title, item.resumo, item.categoria]),
        )
        .sort(
          (a, b) =>
            new Date(b.data_atualizacao).getTime() - new Date(a.data_atualizacao).getTime() ||
            Number(b.id) - Number(a.id),
        );
      return {
        ok: true,
        items: items.slice(offset, offset + limit) as RadarUpdateSummary[],
        hasMore: items.length > offset + limit,
      };
    };
    if (hasContentSnapshot()) return fromSnapshot();

    try {
      const rows = await sql`
        SELECT
          r.id::text AS id, r.title, r.resumo, r.categoria, r.classificacao,
          r.data_atualizacao,
          COALESCE((
            SELECT e->>'imagem_url'
            FROM jsonb_array_elements(COALESCE(r.evidencias, '[]'::jsonb)) AS visual(e)
            WHERE e->>'tipo' = 'imagem_item_visual'
              AND NULLIF(e->>'imagem_url', '') IS NOT NULL
            ORDER BY e->>'produto'
            LIMIT 1
          ), '') AS imagem_url,
          COALESCE((
            SELECT e->>'imagem_alt'
            FROM jsonb_array_elements(COALESCE(r.evidencias, '[]'::jsonb)) AS visual(e)
            WHERE e->>'tipo' = 'imagem_item_visual'
              AND NULLIF(e->>'imagem_url', '') IS NOT NULL
            ORDER BY e->>'produto'
            LIMIT 1
          ), r.title) AS imagem_alt
        FROM radar_updates r
        WHERE r.status = 'aprovado'
          AND (
            ${data.query ?? ""} = ''
            OR r.title ILIKE ${term}
            OR r.resumo ILIKE ${term}
            OR COALESCE(r.categoria, '') ILIKE ${term}
          )
        ORDER BY r.data_atualizacao DESC, r.id DESC
        LIMIT ${limit + 1} OFFSET ${offset}
      `;
      return {
        ok: true,
        items: rows.slice(0, limit) as RadarUpdateSummary[],
        hasMore: rows.length > limit,
      };
    } catch (error) {
      console.error("Falha ao consultar Radar Tech; usando snapshot persistente:", error);
      return fromSnapshot();
    }
  });

export const getRadarUpdateById = createServerFn({ method: "GET" })
  .validator((id: string) => id)
  .handler(async ({ data }): Promise<RadarDetailResult> => {
    const id = Number(data);
    if (!/^\d+$/.test(data) || !Number.isSafeInteger(id) || id <= 0) {
      return { ok: true, item: null };
    }

    const fromSnapshot = () => {
      const item = getSnapshotRadar().find((entry) => Number(entry.id) === id);
      return {
        ok: true,
        item: (item as unknown as RadarUpdateDetail | undefined) ?? null,
      };
    };
    if (hasContentSnapshot()) return fromSnapshot();

    try {
      const rows = await sql`
        SELECT
          r.id::text AS id, r.topic, r.title, r.resumo, r.descricao, r.categoria,
          r.classificacao,
          COALESCE((
            SELECT jsonb_agg(jsonb_build_object(
              'url', e->>'url', 'titulo', e->>'titulo', 'fonte', e->>'fonte',
              'data_fonte', e->>'data_fonte', 'tipo', e->>'tipo', 'produto', e->>'produto',
              'imagem_url', e->>'imagem_url', 'imagem_alt', e->>'imagem_alt',
              'imagem_fonte', e->>'imagem_fonte', 'imagem_autor', e->>'imagem_autor',
              'imagem_credito_url', e->>'imagem_credito_url',
              'imagem_licenca', e->>'imagem_licenca', 'imagem_licenca_url', e->>'imagem_licenca_url'
            ))
            FROM jsonb_array_elements(COALESCE(r.evidencias, '[]'::jsonb)) AS e
            WHERE NULLIF(e->>'url', '') IS NOT NULL
               OR (e->>'tipo' = 'imagem_item_visual' AND NULLIF(e->>'imagem_url', '') IS NOT NULL)
          ), '[]'::jsonb) AS evidencias,
          COALESCE(r.fontes, '[]'::jsonb) AS fontes,
          r.data_atualizacao, r.created_at
        FROM radar_updates r
        WHERE r.id = ${id} AND r.status = 'aprovado'
        LIMIT 1
      `;
      return { ok: true, item: (rows[0] as RadarUpdateDetail | undefined) ?? null };
    } catch (error) {
      console.error(
        "Falha ao consultar detalhe do Radar Tech; usando snapshot persistente:",
        error,
      );
      const item = getSnapshotRadar().find((entry) => Number(entry.id) === id);
      return { ok: true, item: (item as unknown as RadarUpdateDetail | undefined) ?? null };
    }
  });
