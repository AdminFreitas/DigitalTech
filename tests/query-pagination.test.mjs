import assert from "node:assert/strict";
import test from "node:test";

import {
  CATEGORY_FETCH_SIZE,
  CATEGORY_PAGE_SIZE,
  buildCategoryLikePattern,
  normalizeCategoryOffset,
  normalizeCategoryQuery,
  splitCategoryPage,
} from "../src/lib/query-pagination.ts";

test("a página de categoria busca um registro extra para detectar a próxima página", () => {
  assert.equal(CATEGORY_PAGE_SIZE, 12);
  assert.equal(CATEGORY_FETCH_SIZE, 13);
});

test("o deslocamento rejeita valores inválidos e negativos e remove frações", () => {
  assert.equal(normalizeCategoryOffset(undefined), 0);
  assert.equal(normalizeCategoryOffset("inválido"), 0);
  assert.equal(normalizeCategoryOffset(-8), 0);
  assert.equal(normalizeCategoryOffset(4.9), 4);
  assert.equal(normalizeCategoryOffset("24"), 24);
});

test("a pesquisa é aparada e limitada a 100 caracteres", () => {
  assert.equal(normalizeCategoryQuery("  inteligência artificial  "), "inteligência artificial");
  assert.equal(normalizeCategoryQuery("x".repeat(120)).length, 100);
  assert.equal(normalizeCategoryQuery(null), "");
});

test("termos LIKE escapam curingas e barra invertida", () => {
  assert.equal(buildCategoryLikePattern("ia%_\\"), "%ia\\%\\_\\\\%");
});

test("a paginação retorna 12 registros e sinaliza a existência de mais", () => {
  const rows = Array.from({ length: 13 }, (_, index) => index + 1);
  const page = splitCategoryPage(rows);
  assert.deepEqual(page.items, rows.slice(0, 12));
  assert.equal(page.hasMore, true);
});

test("a última página não sinaliza registros adicionais", () => {
  const page = splitCategoryPage([1, 2, 3]);
  assert.deepEqual(page.items, [1, 2, 3]);
  assert.equal(page.hasMore, false);
});
