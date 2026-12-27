export const CATEGORY_PAGE_SIZE = 12;
export const CATEGORY_FETCH_SIZE = CATEGORY_PAGE_SIZE + 1;

export function normalizeCategoryOffset(value: unknown): number {
  const offset = Number(value);
  return Number.isFinite(offset) ? Math.max(0, Math.trunc(offset)) : 0;
}

export function normalizeCategoryQuery(value: unknown): string {
  return String(value ?? "")
    .trim()
    .slice(0, 100);
}

export function buildCategoryLikePattern(query: string): string {
  return `%${query.replace(/[\\%_]/g, "\\$&")}%`;
}

export function splitCategoryPage<T>(rows: readonly T[]) {
  return {
    items: rows.slice(0, CATEGORY_PAGE_SIZE),
    hasMore: rows.length > CATEGORY_PAGE_SIZE,
  };
}
