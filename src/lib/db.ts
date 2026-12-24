import { neon } from "@neondatabase/serverless";

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL nao encontrada no .env");
}

const rawSql = neon(process.env.DATABASE_URL);

type CacheEntry = {
  expiresAt: number;
  value: unknown;
};

const resultCache = new Map<string, CacheEntry>();
const inFlight = new Map<string, Promise<unknown>>();
const READ_CACHE_TTL_MS = 120_000;
const MAX_CACHE_ENTRIES = 256;

// Cacheia somente SELECTs determinísticos. Consultas com lock, relógio,
// sequência, aleatoriedade ou funções de estado sempre vão direto ao Neon.
const NON_CACHEABLE_SQL =
  /\b(for\s+(?:update|share)|nextval|currval|setval|now\s*\(|clock_timestamp|statement_timestamp|transaction_timestamp|random\s*\(|pg_advisory|txid_current)\b/i;

export const sql = new Proxy(rawSql, {
  apply(target, thisArg, args) {
    const [strings] = args as [TemplateStringsArray, ...unknown[]];
    if (!strings || !Array.isArray(strings)) {
      return Reflect.apply(target, thisArg, args);
    }

    const query = strings.join(" ");
    if (!/^\s*select\b/i.test(query) || NON_CACHEABLE_SQL.test(query)) {
      return Reflect.apply(target, thisArg, args);
    }

    let key: string;
    try {
      const serialized = JSON.stringify([query, args.slice(1)]);
      if (!serialized) return Reflect.apply(target, thisArg, args);
      key = serialized;
    } catch {
      return Reflect.apply(target, thisArg, args);
    }

    const now = Date.now();
    const cached = resultCache.get(key);
    if (cached && cached.expiresAt > now) {
      return Promise.resolve(cached.value);
    }
    if (cached) resultCache.delete(key);

    const pending = inFlight.get(key);
    if (pending) return pending;

    const request = Promise.resolve(Reflect.apply(target, thisArg, args))
      .then((value: unknown) => {
        const savedAt = Date.now();

        for (const [entryKey, entry] of resultCache) {
          if (entry.expiresAt <= savedAt) resultCache.delete(entryKey);
        }

        if (resultCache.size >= MAX_CACHE_ENTRIES) {
          const oldestKey = resultCache.keys().next().value;
          if (typeof oldestKey === "string") resultCache.delete(oldestKey);
        }

        resultCache.set(key, {
          expiresAt: savedAt + READ_CACHE_TTL_MS,
          value,
        });
        return value;
      })
      .finally(() => {
        inFlight.delete(key);
      });

    inFlight.set(key, request);
    return request;
  },
}) as typeof rawSql;
