import type { Occurrence } from "./types";

/** Keep occurrences whose title or description contains `query` (case-insensitive). */
export function filterBySearch(
  items: Occurrence[],
  query: string,
): Occurrence[] {
  const needle = query.trim().toLowerCase();
  if (!needle) return items;
  return items.filter(({ todo }) =>
    `${todo.title} ${todo.description ?? ""}`.toLowerCase().includes(needle),
  );
}

export type Page<T> = {
  items: T[];
  /** Current page, 1-based, clamped into `1..pageCount`. */
  page: number;
  pageCount: number;
  total: number;
  /** 1-based position of the first / last item shown (0 when empty). */
  from: number;
  to: number;
};

/** Slice `items` into one page. An out-of-range `page` (e.g. after a delete) is clamped. */
export function paginate<T>(
  items: T[],
  page: number,
  pageSize: number,
): Page<T> {
  const total = items.length;
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  const current = Math.min(Math.max(1, page), pageCount);
  const start = (current - 1) * pageSize;
  const slice = items.slice(start, start + pageSize);
  return {
    items: slice,
    page: current,
    pageCount,
    total,
    from: total === 0 ? 0 : start + 1,
    to: start + slice.length,
  };
}
