import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { buildSnapshot, isValidSnapshot, refreshSnapshot } from "../scripts/refresh-content-snapshot.mjs";

const completeSnapshot = () => ({
  schemaVersion: 1,
  generatedAt: "2026-12-28T00:00:00.000Z",
  articles: [
    {
      id: 10,
      titulo: "Artigo",
      slug: "artigo",
      resumo: "Resumo do artigo",
      data_publicacao: "2026-12-27T10:00:00.000Z",
      categoria_id: 1,
      categoria: "Tecnologia",
      categoria_slug: "tecnologia",
      categoria_pai_slug: null,
    },
    {
      id: 163,
      titulo: "Investigação",
      slug: "investigacao",
      resumo: "Resumo da investigação",
      data_publicacao: "2026-12-27T09:00:00.000Z",
      categoria_id: 2,
      categoria: "Arquivos Ocultos",
      categoria_slug: "arquivos-ocultos",
      categoria_pai_slug: "investigacao-digital",
    },
  ],
  news: [{
    id: 358,
    titulo: "Notícia",
    slug: "noticia",
    resumo: "Resumo da notícia",
    data_publicacao: "2026-12-27T08:00:00.000Z",
  }],
  categories: [{ id: 1, nome: "Tecnologia", slug: "tecnologia" }],
  radar: [{
    id: "1",
    title: "Radar",
    resumo: "Resumo do Radar",
    data_atualizacao: "2026-12-27T07:00:00.000Z",
  }],
});

test("aceita snapshot completo com os quatro conjuntos editoriais", () => {
  assert.equal(isValidSnapshot(completeSnapshot()), true);
});

test("rejeita schema incompatível, data inválida e estrutura incompleta", () => {
  const valid = completeSnapshot();

  assert.equal(isValidSnapshot({ ...valid, schemaVersion: 2 }), false);
  assert.equal(isValidSnapshot({ ...valid, generatedAt: "data-inválida" }), false);
  assert.equal(isValidSnapshot({ ...valid, radar: undefined }), false);
});

test("rejeita snapshot vazio", () => {
  const empty = completeSnapshot();
  empty.articles = [];
  empty.news = [];
  empty.categories = [];
  empty.radar = [];

  assert.equal(isValidSnapshot(empty), false);
});

test("preserva o último snapshot quando o Neon responde HTTP 402", async () => {
  await assertSnapshotPreserved(new Error("Server error (HTTP status 402)"));
});

test("preserva o último snapshot quando a conexão expira", async () => {
  await assertSnapshotPreserved(new Error("ETIMEDOUT"));
});

test("preserva o último snapshot quando o socket é encerrado", async () => {
  await assertSnapshotPreserved(new Error("socket closed"));
});

async function assertSnapshotPreserved(databaseError) {
  const directory = await mkdtemp(join(tmpdir(), "digitaltech-snapshot-"));
  const snapshotPath = join(directory, "content-snapshot.json");
  const previous = completeSnapshot();
  const previousContent = JSON.stringify(previous, null, 2) + "\n";
  await writeFile(snapshotPath, previousContent, "utf8");

  try {
    await assert.rejects(
      refreshSnapshot({
        databaseUrl: "postgresql://ci:ci@127.0.0.1:5432/digitaltech",
        snapshotPath,
        sqlClient: async () => {
          throw databaseError;
        },
      }),
    );
    assert.equal(await readFile(snapshotPath, "utf8"), previousContent);
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
}

test("rejeita cada conjunto editorial ausente e preserva a versão anterior", async () => {
  const cases = [
    ["artigos", (datasets) => (datasets.articles = [])],
    [
      "artigos tradicionais",
      (datasets) => (datasets.articles = [datasets.articles[1]]),
    ],
    ["notícias", (datasets) => (datasets.news = [])],
    ["categorias", (datasets) => (datasets.categories = [])],
    ["Radar Tech", (datasets) => (datasets.radar = [])],
    [
      "investigações",
      (datasets) => (datasets.articles = [datasets.articles[0]]),
    ],
    [
      "classificação editorial",
      (datasets) => {
        delete datasets.articles[1].categoria_pai_slug;
      },
    ],
  ];

  for (const [missing, makeMissing] of cases) {
    const directory = await mkdtemp(join(tmpdir(), "digitaltech-snapshot-incomplete-"));
    const snapshotPath = join(directory, "content-snapshot.json");
    const previous = completeSnapshot();
    const previousContent = JSON.stringify(previous, null, 2) + "\n";
    await writeFile(snapshotPath, previousContent, "utf8");

    const valid = completeSnapshot();
    const datasets = {
      articles: valid.articles,
      news: valid.news,
      categories: valid.categories,
      radar: valid.radar,
    };
    makeMissing(datasets);

    const sqlClient = async (strings) => {
      const query = strings.join("");
      if (query.includes("FROM artigos a")) return datasets.articles;
      if (query.includes("FROM noticias n")) return datasets.news;
      if (query.includes("FROM categorias")) return datasets.categories;
      if (query.includes("FROM radar_updates")) return datasets.radar;
      throw new Error("Consulta SQL não reconhecida no teste.");
    };

    try {
      await assert.rejects(
        refreshSnapshot({
          databaseUrl: "postgresql://ci:ci@127.0.0.1:5432/digitaltech",
          snapshotPath,
          sqlClient,
        }),
        /conjunto editorial incompleto/,
        `deveria rejeitar snapshot sem ${missing}`,
      );
      assert.equal(await readFile(snapshotPath, "utf8"), previousContent);
    } finally {
      await rm(directory, { recursive: true, force: true });
    }
  }
});

test("mantém todos os campos e metadados retornados pelas consultas", async () => {
  const datasets = {
    articles: [
      {
        id: 163,
        titulo: "Investigação original",
        slug: "investigacao-original",
        resumo: "Resumo original",
        data_publicacao: "2026-12-27T10:00:00.000Z",
        categoria_id: 2,
        categoria: "Arquivos Ocultos",
        categoria_slug: "arquivos-ocultos",
        categoria_pai_slug: "investigacao-digital",
        conteudo_md: "# Conteúdo",
        fontes: [{ nome: "Fonte original", url: "https://example.com" }],
        evidencias: [{ tipo: "documento", descricao: "Evidência original" }],
      },
      {
        id: 10,
        titulo: "Artigo original",
        slug: "artigo-original",
        resumo: "Resumo original",
        data_publicacao: "2026-12-27T09:00:00.000Z",
        categoria_id: 1,
        categoria: "Tecnologia",
        categoria_slug: "tecnologia",
        categoria_pai_slug: null,
      },
    ],
    news: [
      {
        id: 358,
        titulo: "Notícia original",
        slug: "noticia-original",
        resumo: "Resumo original",
        data_publicacao: "2026-12-27T08:00:00.000Z",
        meta_title: "Meta original",
        meta_description: "Descrição original",
        cover_image: "https://example.com/capa.webp",
      },
    ],
    categories: [{ id: 1, nome: "Tecnologia", slug: "tecnologia", cor: "#00d4ff" }],
    radar: [
      {
        id: "7",
        title: "Radar original",
        resumo: "Resumo original",
        data_atualizacao: "2026-12-27T07:00:00.000Z",
        evidencias: [{ tipo: "fonte", url: "https://example.com/fonte" }],
        fontes: ["https://example.com/fonte"],
      },
    ],
  };

  const sqlClient = async (strings) => {
    const query = strings.join("");
    if (query.includes("FROM artigos a")) return datasets.articles;
    if (query.includes("FROM noticias n")) return datasets.news;
    if (query.includes("FROM categorias")) return datasets.categories;
    if (query.includes("FROM radar_updates")) return datasets.radar;
    throw new Error("Consulta SQL não reconhecida no teste.");
  };

  const snapshot = await buildSnapshot(sqlClient);

  assert.deepEqual(snapshot.articles, datasets.articles);
  assert.deepEqual(snapshot.news, datasets.news);
  assert.deepEqual(snapshot.categories, datasets.categories);
  assert.deepEqual(snapshot.radar, datasets.radar);
});
