export interface RadarUpdateSummary {
  id: string;
  title: string;
  resumo: string;
  categoria: string;
  classificacao: string;
  data_atualizacao: string | Date;
}

export interface RadarEvidence {
  url?: string | null;
  titulo?: string | null;
  fonte?: string | null;
  data_fonte?: string | null;
  imagem_url?: string | null;
}

export interface RadarUpdateDetail extends RadarUpdateSummary {
  topic: string;
  descricao: string;
  evidencias: RadarEvidence[];
  fontes: string[];
  created_at: string | Date;
}

export interface RadarListResult {
  ok: boolean;
  items: RadarUpdateSummary[];
  hasMore: boolean;
}

export interface RadarDetailResult {
  ok: boolean;
  item: RadarUpdateDetail | null;
}
