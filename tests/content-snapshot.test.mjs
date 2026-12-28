import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { isValidSnapshot, refreshSnapshot } from "../scripts/refresh-content-snapshot.mjs";

test("aceita snapshot completo com schema suportado", () => {
  assert.equal(
    isValidSnapshot({
      schemaVersion: 1,
      generatedAt: "2026-12-28T00:00:00.000Z",
      articles: [],
      news: [],
      categories: [],
      radar: [],
    }),
    true,
  );
});

test("rejeita schema incompatível", () => {
  assert.equal(
    isValidSnapshot({
      schemaVersion: 2,
      generatedAt: "2026-12-28T00:00:00.000Z",
      articles: [],
      news: [],
      categories: [],
      radar: [],
    }),
    false,
  );
});

test("rejeita snapshot parcial ou sem data de geração", () => {
  assert.equal(
    isValidSnapshot({
      schemaVersion: 1,
      generatedAt: null,
      articles: [],
      news: [],
      categories: [],
      radar: [],
    }),
    false,
  );
  assert.equal(
    isValidSnapshot({
      schemaVersion: 1,
      generatedAt: "2026-12-28T00:00:00.000Z",
      articles: [],
      news: [],
      categories: [],
    }),
    false,
  );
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
  const previous = {
    schemaVersion: 1,
    generatedAt: "2026-12-27T12:00:00.000Z",
    articles: [{ slug: "artigo-existente" }],
    news: [{ slug: "noticia-existente" }],
    categories: [{ slug: "tecnologia" }],
    radar: [],
  };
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

test("rejeita cada editoria ausente e preserva a versão anterior", async () => {
  const cases = [
    "artigos",
    "artigos tradicionais",
    "notícias",
    "categorias",
    "Radar Tech",
    "investigações",
  ];

  for (const missing of cases) {
    const directory = await mkdtemp(join(tmpdir(), "digitaltech-snapshot-incomplete-"));
    const snapshotPath = join(directory, "content-snapshot.json");
    const previous = {
      schemaVersion: 1,
      generatedAt: "2026-12-27T12:00:00.000Z",
      articles: [
        { id: 10, slug: "artigo-existente", categoria_pai_slug: null },
        { id: 163, slug: "investigacao-existente", categoria_pai_slug: "investigacao-digital" },
      ],
      news: [{ id: 358, slug: "noticia-existente" }],
      categories: [{ id: 1, slug: "tecnologia" }],
      radar: [{ id: "1" }],
    };
    const previousContent = JSON.stringify(previous, null, 2) + "\n";
    await writeFile(snapshotPath, previousContent, "utf8");

    const datasets = {
      articles: [
        { id: 10, categoria_pai_slug: null },
        { id: 163, categoria_pai_slug: "investigacao-digital" },
      ],
      news: [{ id: 358 }],
      categories: [{ id: 1 }],
      radar: [{ id: "1" }],
    };

    if (missing === "artigos") datasets.articles = [];
    if (missing === "artigos tradicionais") {
      datasets.articles = [{ id: 163, categoria_pai_slug: "investigacao-digital" }];
    }
    if (missing === "notícias") datasets.news = [];
    if (missing === "categorias") datasets.categories = [];
    if (missing === "Radar Tech") datasets.radar = [];
    if (missing === "investigações") {
      datasets.articles = [{ id: 10, categoria_pai_slug: null }];
    }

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
