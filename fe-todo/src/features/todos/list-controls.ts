import { TODO_DEFAULT_SORT, type TodoSort } from "@/constants";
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

/**
 * Reorder occurrences. The default keeps the tab's own order (e.g. Upcoming is by date);
 * any other choice sorts by that field, with undated todos last for "due date".
 */
export function sortOccurrences(
  items: Occurrence[],
  sort: TodoSort,
): Occurrence[] {
  if (sort === TODO_DEFAULT_SORT) return items;
  const created = (o: Occurrence) => Date.parse(o.todo.createdAt);
  const due = (o: Occurrence) => o.dueAt?.getTime() ?? Infinity;
  const byTitle = (a: Occurrence, b: Occurrence) =>
    a.todo.title.localeCompare(b.todo.title, undefined, {
      sensitivity: "base",
    });
  const compare: Record<TodoSort, (a: Occurrence, b: Occurrence) => number> = {
    newest: (a, b) => created(b) - created(a),
    oldest: (a, b) => created(a) - created(b),
    title_asc: byTitle,
    title_desc: (a, b) => byTitle(b, a),
    due_date: (a, b) => (due(a) === due(b) ? 0 : due(a) < due(b) ? -1 : 1),
  };
  return [...items].sort(compare[sort]);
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
