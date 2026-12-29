import rawSnapshot from "@/data/content-snapshot.json";

export interface SnapshotArticle {
  id: number | string;
  titulo: string;
  slug: string;
  resumo: string;
  subtitulo?: string | null;
  conteudo_md?: string | null;
  conteudo_html?: string | null;
  tempo_leitura?: string | number | null;
  data_publicacao: string | Date;
  imagem_url?: string | null;
  imagem_alt?: string | null;
  imagem_fonte?: string | null;
  imagem_autor?: string | null;
  imagem_link?: string | null;
  editoria_destaque?: boolean;
  atualizado_em?: string | Date | null;
  categoria_id: number | string;
  categoria: string;
  categoria_slug: string;
  categoria_pai?: string | null;
  categoria_pai_slug?: string | null;
  fontes?: unknown[] | null;
  evidencias?: unknown[] | null;
}

export interface SnapshotNews {
  id: number | string;
  titulo: string;
  slug: string;
  resumo: string;
  meta_title?: string | null;
  meta_description?: string | null;
  imagem_alt?: string | null;
  destaque?: boolean;
  fonte?: string | null;
  url_fonte?: string | null;
  data_publicacao: string | Date;
  tempo_leitura?: number | string | null;
  conteudo_md?: string | null;
  conteudo_html?: string | null;
  categoria_id?: number | string | null;
  categoria_nome?: string | null;
  categoria_slug?: string | null;
  categoria_cor?: string | null;
  cover_image?: string | null;
}

export interface SnapshotCategory {
  id: number | string;
  nome: string;
  slug: string;
  descricao?: string | null;
  cor?: string | null;
  parent_id?: number | string | null;
  ativo?: boolean;
}

export interface SnapshotRadar {
  id: string;
  topic: string;
  title: string;
  resumo: string;
  descricao: string;
  categoria: string;
  classificacao: string;
  evidencias: Array<Record<string, unknown>>;
  fontes: string[];
  data_atualizacao: string | Date;
  created_at: string | Date;
  imagem_url?: string | null;
  imagem_alt?: string | null;
}

export interface ContentSnapshot {
  schemaVersion: 1;
  generatedAt: string | null;
  articles: SnapshotArticle[];
  news: SnapshotNews[];
  categories: SnapshotCategory[];
  radar: SnapshotRadar[];
}

const snapshot = rawSnapshot as unknown as ContentSnapshot;

export function getContentSnapshot(): ContentSnapshot {
  return snapshot;
}

export function isCompleteContentSnapshot(value: unknown): value is ContentSnapshot {
  if (!value || typeof value !== "object") return false;

  const candidate = value as Partial<ContentSnapshot>;
  if (
    candidate.schemaVersion !== 1 ||
    typeof candidate.generatedAt !== "string" ||
    Number.isNaN(Date.parse(candidate.generatedAt)) ||
    !Array.isArray(candidate.articles) ||
    !Array.isArray(candidate.news) ||
    !Array.isArray(candidate.categories) ||
    !Array.isArray(candidate.radar)
  ) {
    return false;
  }

  const hasText = (item: unknown, key: string) => {
    if (!item || typeof item !== "object") return false;
    const value = (item as Record<string, unknown>)[key];
    return typeof value === "string" && value.trim().length > 0;
  };
  const hasDate = (item: unknown, key: string) => {
    if (!item || typeof item !== "object") return false;
    const value = (item as Record<string, unknown>)[key];
    return (
      (typeof value === "string" || value instanceof Date) &&
      !Number.isNaN(Date.parse(String(value)))
    );
  };

  const validArticles = candidate.articles.filter(
    (item) =>
      item &&
      item.id != null &&
      hasText(item, "titulo") &&
      hasText(item, "slug") &&
      hasText(item, "resumo") &&
      hasDate(item, "data_publicacao") &&
      item.categoria_id != null &&
      hasText(item, "categoria") &&
      hasText(item, "categoria_slug") &&
      Object.prototype.hasOwnProperty.call(item, "categoria_pai_slug") &&
      (item.categoria_pai_slug === null || typeof item.categoria_pai_slug === "string"),
  );
  const validNews = candidate.news.filter(
    (item) =>
      item &&
      item.id != null &&
      hasText(item, "titulo") &&
      hasText(item, "slug") &&
      hasText(item, "resumo") &&
      hasDate(item, "data_publicacao"),
  );
  const validCategories = candidate.categories.filter(
    (item) => item && item.id != null && hasText(item, "nome") && hasText(item, "slug"),
  );
  const validRadar = candidate.radar.filter(
    (item) =>
      item &&
      hasText(item, "id") &&
      hasText(item, "title") &&
      hasText(item, "resumo") &&
      hasDate(item, "data_atualizacao"),
  );
  const investigations = validArticles.filter(
    (item) => item.categoria_pai_slug === "investigacao-digital",
  );
  const regularArticles = validArticles.length - investigations.length;

  return (
    validArticles.length === candidate.articles.length &&
    validNews.length === candidate.news.length &&
    validCategories.length === candidate.categories.length &&
    validRadar.length === candidate.radar.length &&
    regularArticles > 0 &&
    investigations.length > 0 &&
    validNews.length > 0 &&
    validCategories.length > 0 &&
    validRadar.length > 0
  );
}

export function hasContentSnapshot(): boolean {
  return isCompleteContentSnapshot(snapshot);
}

export function getSnapshotArticles(): SnapshotArticle[] {
  return Array.isArray(snapshot.articles) ? snapshot.articles : [];
}

export function getSnapshotNews(): SnapshotNews[] {
  return Array.isArray(snapshot.news) ? snapshot.news : [];
}

export function getSnapshotCategories(): SnapshotCategory[] {
  return Array.isArray(snapshot.categories) ? snapshot.categories : [];
}

export function getSnapshotRadar(): SnapshotRadar[] {
  return Array.isArray(snapshot.radar) ? snapshot.radar : [];
}

export function snapshotMatches(value: string, fields: unknown[]): boolean {
  const needle = value.trim().toLocaleLowerCase("pt-BR");
  if (!needle) return true;

  return fields.some((field) =>
    String(field ?? "")
      .toLocaleLowerCase("pt-BR")
      .includes(needle),
  );
}
