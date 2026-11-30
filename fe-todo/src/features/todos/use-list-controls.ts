"use client";

import { useState } from "react";
import {
  TODO_DEFAULT_PAGE_SIZE,
  TODO_DEFAULT_SORT,
  type TodoSort,
} from "@/constants";

/**
 * Search text, sort, page size and current page for a todo list.
 * Changing the search or page size jumps back to page 1.
 */
export function useListControls() {
  const [query, setQuery] = useState("");
  const [pageSize, setPageSize] = useState<number>(TODO_DEFAULT_PAGE_SIZE);
  const [sort, setSort] = useState<TodoSort>(TODO_DEFAULT_SORT);
  const [page, setPage] = useState(1);

  return {
    query,
    sort,
    pageSize,
    page,
    setPage,
    setQuery: (value: string) => {
      setQuery(value);
      setPage(1);
    },
    setSort: (value: TodoSort) => {
      setSort(value);
      setPage(1);
    },
    setPageSize: (value: number) => {
      setPageSize(value);
      setPage(1);
    },
  };
}
