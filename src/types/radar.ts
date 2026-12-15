export interface RadarUpdateSummary {
  id: string;
  title: string;
  resumo: string;
  categoria: string;
  classificacao: string;
  data_atualizacao: string | Date;
  imagem_url?: string | null;
}

export interface RadarEvidence {
  url?: string | null;
  titulo?: string | null;
  fonte?: string | null;
  data_fonte?: string | null;
  imagem_url?: string | null;
  produto?: string | null;
  imagem_alt?: string | null;
  imagem_fonte?: string | null;
  imagem_autor?: string | null;
  imagem_credito_url?: string | null;
  imagem_licenca?: string | null;
  imagem_licenca_url?: string | null;
  imagem_licenca?: string | null;
  tipo?: string | null;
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
