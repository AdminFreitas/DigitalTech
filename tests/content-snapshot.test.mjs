import test from "node:test";
import assert from "node:assert/strict";
import { isValidSnapshot } from "../scripts/refresh-content-snapshot.mjs";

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
