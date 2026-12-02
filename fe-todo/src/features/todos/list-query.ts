import {
  TODO_DEFAULT_PAGE_SIZE,
  TODO_PAGE_SIZE_OPTIONS,
  TODO_SEARCH_MAX_LENGTH,
} from "@/constants";
import type { TodoListQuery } from "./types";

type RawParams = Record<string, string | string[] | undefined>;

const first = (value: string | string[] | undefined) =>
  Array.isArray(value) ? value[0] : value;

/** Invalid values fall back to defaults so a hand-edited URL can't make the API reject the request. */
export function parseListQuery(params: RawParams): TodoListQuery {
  const page = Number(first(params.page));
  const limit = Number(first(params.limit));
  return {
    search: (first(params.q) ?? "").trim().slice(0, TODO_SEARCH_MAX_LENGTH),
    page: Number.isInteger(page) && page >= 1 ? page : 1,
    limit: (TODO_PAGE_SIZE_OPTIONS as readonly number[]).includes(limit)
      ? limit
      : TODO_DEFAULT_PAGE_SIZE,
  };
}

export function buildListHref(
  pathname: string,
  { search, page, limit }: TodoListQuery,
): string {
  const params = new URLSearchParams();
  if (search) params.set("q", search);
  if (page > 1) params.set("page", String(page));
  if (limit !== TODO_DEFAULT_PAGE_SIZE) params.set("limit", String(limit));
  const query = params.toString();
  return query ? `${pathname}?${query}` : pathname;
}
