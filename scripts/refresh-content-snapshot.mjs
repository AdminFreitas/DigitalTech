import { neon } from "@neondatabase/serverless";
import { readFile, rename, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const SNAPSHOT_PATH = resolve(ROOT, "src/data/content-snapshot.json");
const MAX_SNAPSHOT_BYTES = 20 * 1024 * 1024;

export function isValidSnapshot(value) {
  if (
    !value ||
    value.schemaVersion !== 1 ||
    typeof value.generatedAt !== "string" ||
    Number.isNaN(Date.parse(value.generatedAt)) ||
    !Array.isArray(value.articles) ||
    !Array.isArray(value.news) ||
    !Array.isArray(value.categories) ||
    !Array.isArray(value.radar)
  ) {
    return false;
  }

  const hasText = (item, key) =>
    typeof item?.[key] === "string" && item[key].trim().length > 0;
  const hasDate = (item, key) =>
    (typeof item?.[key] === "string" || item?.[key] instanceof Date) &&
    !Number.isNaN(Date.parse(item[key]));

  const validArticles = value.articles.filter(
    (item) =>
      item &&
      typeof item === "object" &&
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
  const validNews = value.news.filter(
    (item) =>
      item &&
      typeof item === "object" &&
      item.id != null &&
      hasText(item, "titulo") &&
      hasText(item, "slug") &&
      hasText(item, "resumo") &&
      hasDate(item, "data_publicacao"),
  );
  const validCategories = value.categories.filter(
    (item) =>
      item &&
      typeof item === "object" &&
      item.id != null &&
      hasText(item, "nome") &&
      hasText(item, "slug"),
  );
  const validRadar = value.radar.filter(
    (item) =>
      item &&
      typeof item === "object" &&
      hasText(item, "id") &&
      hasText(item, "title") &&
      hasText(item, "resumo") &&
      hasDate(item, "data_atualizacao"),
  );
  const investigationCount = validArticles.filter(
    (item) => item.categoria_pai_slug === "investigacao-digital",
  ).length;
  const regularArticleCount = validArticles.length - investigationCount;

  return (
    validArticles.length === value.articles.length &&
    validNews.length === value.news.length &&
    validCategories.length === value.categories.length &&
    validRadar.length === value.radar.length &&
    regularArticleCount > 0 &&
    investigationCount > 0 &&
    validNews.length > 0 &&
    validCategories.length > 0 &&
    validRadar.length > 0
  );
}

function publicSnapshotContent(value) {
  return {
    schemaVersion: 1,
    articles: value.articles,
    news: value.news,
    categories: value.categories,
    radar: value.radar,
  };
}

export async function buildSnapshot(sql) {
  const [articles, news, categories, radar] = await Promise.all([
    sql`
      SELECT
        a.id, a.titulo, a.slug, a.resumo, a.subtitulo, a.conteudo_md, a.conteudo_html,
        a.tempo_leitura, a.data_publicacao, a.imagem_url, a.imagem_alt, a.imagem_fonte,
        a.imagem_autor, a.imagem_link, a.editoria_destaque, a.atualizado_em,
        a.categoria_id, c.nome AS categoria, c.slug AS categoria_slug,
        p.nome AS categoria_pai, p.slug AS categoria_pai_slug,
        a.fontes, a.evidencias
      FROM artigos a
      JOIN categorias c ON c.id = a.categoria_id
      LEFT JOIN categorias p ON p.id = c.parent_id
      WHERE a.status = 'publicado'
      ORDER BY a.data_publicacao DESC, a.id DESC
    `,
    sql`
      SELECT
        n.id, n.titulo, n.slug, n.resumo, n.meta_title, n.meta_description,
        n.imagem_alt, n.destaque, n.fonte, n.url_fonte, n.data_publicacao, n.tempo_leitura,
        n.conteudo_md, n.conteudo_html, n.categoria_id,
        c.nome AS categoria_nome, c.slug AS categoria_slug, c.cor AS categoria_cor,
        i.url AS cover_image
      FROM noticias n
      LEFT JOIN categorias c ON n.categoria_id = c.id
      LEFT JOIN imagens i ON i.noticia_id = n.id AND i.principal = true
      WHERE n.status = 'publicado'
      ORDER BY n.data_publicacao DESC, n.id DESC
    `,
    sql`
      SELECT id, nome, slug, descricao, cor, parent_id, ativo
      FROM categorias
      WHERE ativo = true AND slug <> 'teorias-sob-investigacao'
      ORDER BY nome
    `,
    sql`
      SELECT
        r.id::text AS id, r.topic, r.title, r.resumo, r.descricao,
        r.categoria, r.classificacao, COALESCE(r.evidencias, '[]'::jsonb) AS evidencias,
        COALESCE(r.fontes, '[]'::jsonb) AS fontes, r.data_atualizacao, r.created_at,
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
      ORDER BY r.data_atualizacao DESC, r.id DESC
    `,
  ]);

  return {
    schemaVersion: 1,
    generatedAt: new Date().toISOString(),
    articles,
    news,
    categories,
    radar,
  };
}

export async function refreshSnapshot({
  databaseUrl = process.env.DATABASE_URL,
  snapshotPath = SNAPSHOT_PATH,
  sqlClient,
} = {}) {
  if (!databaseUrl) {
    throw new Error("DATABASE_URL não está configurada; o snapshot anterior foi preservado.");
  }

  const client = sqlClient ?? neon(databaseUrl);
  const next = await buildSnapshot(client);

  if (!isValidSnapshot(next)) {
    throw new Error(
      "Consulta retornou conjunto editorial incompleto (artigos, notícias, categorias, Radar ou investigações); snapshot anterior preservado.",
    );
  }

  const serialized = JSON.stringify(next, null, 2) + "\n";
  if (Buffer.byteLength(serialized, "utf8") > MAX_SNAPSHOT_BYTES) {
    throw new Error("Snapshot excede o limite de 20 MiB; snapshot anterior preservado.");
  }

  let previous = null;
  try {
    previous = JSON.parse(await readFile(snapshotPath, "utf8"));
  } catch {
    // A primeira execução cria o arquivo; erros de leitura não apagam dados existentes.
  }

  if (
    previous &&
    isValidSnapshot(previous) &&
    JSON.stringify(publicSnapshotContent(previous)) === JSON.stringify(publicSnapshotContent(next))
  ) {
    return { changed: false, counts: countsOf(previous), generatedAt: previous.generatedAt };
  }

  const output = JSON.stringify(next, null, 2) + "\n";
  await writeFile(snapshotPath + ".tmp", output, "utf8");
  await rename(snapshotPath + ".tmp", snapshotPath);
  return { changed: true, counts: countsOf(next), generatedAt: next.generatedAt };
}

function countsOf(snapshot) {
  return {
    articles: snapshot.articles.length,
    news: snapshot.news.length,
    categories: snapshot.categories.length,
    radar: snapshot.radar.length,
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  try {
    const result = await refreshSnapshot();
    console.log(JSON.stringify(result));
  } catch (error) {
    console.error("Falha ao atualizar snapshot; a última versão válida foi preservada.", error);
    process.exitCode = 1;
  }
}
