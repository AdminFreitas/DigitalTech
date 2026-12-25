import assert from "node:assert/strict";
import test from "node:test";
import { normalizarTempoLeitura } from "../src/lib/reading-time.ts";

test("normaliza números e strings numéricas", () => {
  assert.equal(normalizarTempoLeitura(2), "2 min");
  assert.equal(normalizarTempoLeitura("4"), "4 min");
});

test("normaliza valores que já incluem a unidade", () => {
  assert.equal(normalizarTempoLeitura("3 min"), "3 min");
  assert.equal(normalizarTempoLeitura("5 minutos"), "5 min");
  assert.equal(normalizarTempoLeitura("3 min de leitura"), "3 min");
  assert.equal(normalizarTempoLeitura("4 MIN"), "4 min");
});

test("arredonda valores fracionários", () => {
  assert.equal(normalizarTempoLeitura("2,4"), "2 min");
  assert.equal(normalizarTempoLeitura(2.6), "3 min");
});

test("rejeita valores ausentes, inválidos ou não positivos", () => {
  assert.equal(normalizarTempoLeitura(null), null);
  assert.equal(normalizarTempoLeitura(undefined), null);
  assert.equal(normalizarTempoLeitura(""), null);
  assert.equal(normalizarTempoLeitura("aproximadamente 2"), null);
  assert.equal(normalizarTempoLeitura(0), null);
  assert.equal(normalizarTempoLeitura(-1), null);
});
