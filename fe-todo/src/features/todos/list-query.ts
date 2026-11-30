import {
  TODO_DEFAULT_PAGE_SIZE,
  TODO_DEFAULT_SORT,
  TODO_SORT_OPTIONS,
  TODO_PAGE_SIZE_OPTIONS,
  TODO_SEARCH_MAX_LENGTH,
} from "@/constants";
import type { TodoListQuery } from "./types";

type RawParams = Record<string, string | string[] | undefined>;

const first = (value: string | string[] | undefined) =>
  Array.isArray(value) ? value[0] : value;

/**
 * Reads `?q=&sort=&page=&limit=` defensively: anything invalid falls back to a default,
 * so a hand-edited URL can never make the API reject the request.
 */
export function parseListQuery(params: RawParams): TodoListQuery {
  const page = Number(first(params.page));
  const limit = Number(first(params.limit));
  return {
    search: (first(params.q) ?? "").trim().slice(0, TODO_SEARCH_MAX_LENGTH),
    sort:
      TODO_SORT_OPTIONS.find((o) => o.value === first(params.sort))?.value ??
      TODO_DEFAULT_SORT,
    page: Number.isInteger(page) && page >= 1 ? page : 1,
    limit: (TODO_PAGE_SIZE_OPTIONS as readonly number[]).includes(limit)
      ? limit
      : TODO_DEFAULT_PAGE_SIZE,
  };
}

/** URL for a list query; defaults are omitted to keep links short. */
export function buildListHref(
  pathname: string,
  { search, sort, page, limit }: TodoListQuery,
): string {
  const params = new URLSearchParams();
  if (search) params.set("q", search);
  if (sort !== TODO_DEFAULT_SORT) params.set("sort", sort);
  if (page > 1) params.set("page", String(page));
  if (limit !== TODO_DEFAULT_PAGE_SIZE) params.set("limit", String(limit));
  const query = params.toString();
  return query ? `${pathname}?${query}` : pathname;
}
