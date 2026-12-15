import { createServerFn } from "@tanstack/react-start";
import { sql } from "@/lib/db";

const PAGE_SIZE = 20;

export type RadarEvidence = {
  url?: string;
  fonte?: string;
  titulo?: string;
  resumo?: string;
};

export type RadarUpdate = {
  id: number;
  topic: string;
  title: string;
  resumo: string;
  descricao: string;
  categoria: string;
  classificacao: string;
  justificativa_editorial: string;
  evidencias: RadarEvidence[];
  fontes: string[];
  data_atualizacao: string | Date;
  periodo_analisado: Record<string, unknown>;
  indicadores: Record<string, unknown>;
  limitacoes: string[];
  created_at: string | Date;
};

function jsonArray<T>(value: unknown): T[] {
  if (Array.isArray(value)) return value as T[];
  if (typeof value === "string") {
    try {
      const parsed: unknown = JSON.parse(value);
      return Array.isArray(parsed) ? (parsed as T[]) : [];
    } catch {
      return [];
    }
  }
  return [];
}

function jsonObject(value: unknown): Record<string, unknown> {
  if (value && typeof value === "object" && !Array.isArray(value)) {
    return value as Record<string, unknown>;
  }
  if (typeof value === "string") {
    try {
      const parsed: unknown = JSON.parse(value);
      return parsed && typeof parsed === "object" && !Array.isArray(parsed)
        ? (parsed as Record<string, unknown>)
        : {};
    } catch {
      return {};
    }
  }
  return {};
}

export const getRadarUpdates = createServerFn({ method: "GET" })
  .validator((data: { page: number }) => ({
    page: Math.max(1, Math.floor(Number(data.page) || 1)),
  }))
  .handler(async ({ data }) => {
    const offset = (data.page - 1) * PAGE_SIZE;
    try {
      const [rows, totals] = await Promise.all([
        sql`
          SELECT id, topic, title, resumo, descricao, categoria, classificacao,
                 justificativa_editorial, evidencias, fontes, data_atualizacao,
                 periodo_analisado, indicadores, limitacoes, created_at
          FROM radar_updates
          WHERE status = 'aprovado'
            AND COALESCE(verificacao_factual->>'estado', '') = 'ok'
            AND COALESCE(verificacao_factual->>'aprovada', 'false') = 'true'
          ORDER BY data_atualizacao DESC, id DESC
          LIMIT ${PAGE_SIZE} OFFSET ${offset}
        `,
        sql`
          SELECT COUNT(*)::int AS total
          FROM radar_updates
          WHERE status = 'aprovado'
            AND COALESCE(verificacao_factual->>'estado', '') = 'ok'
            AND COALESCE(verificacao_factual->>'aprovada', 'false') = 'true'
        `,
      ]);

      const updates = (rows as unknown as Array<Record<string, unknown>>).map((row) => ({
        id: Number(row.id),
        topic: String(row.topic ?? ""),
        title: String(row.title ?? ""),
        resumo: String(row.resumo ?? ""),
        descricao: String(row.descricao ?? ""),
        categoria: String(row.categoria ?? ""),
        classificacao: String(row.classificacao ?? ""),
        justificativa_editorial: String(row.justificativa_editorial ?? ""),
        evidencias: jsonArray<RadarEvidence>(row.evidencias),
        fontes: jsonArray<string>(row.fontes),
        data_atualizacao: row.data_atualizacao as string | Date,
        periodo_analisado: jsonObject(row.periodo_analisado),
        indicadores: jsonObject(row.indicadores),
        limitacoes: jsonArray<string>(row.limitacoes),
        created_at: row.created_at as string | Date,
      }));

      return {
        updates,
        total: Number((totals as unknown as Array<{ total: number | string }>)[0]?.total ?? 0),
        page: data.page,
        pageSize: PAGE_SIZE,
        error: false,
      };
    } catch (error) {
      console.error("[Radar Tech] Falha ao consultar atualizações:", error);
      return { updates: [], total: 0, page: data.page, pageSize: PAGE_SIZE, error: true };
    }
  });
