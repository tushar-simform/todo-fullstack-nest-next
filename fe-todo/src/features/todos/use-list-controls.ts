"use client";

import { useState } from "react";
import { TODO_DEFAULT_PAGE_SIZE } from "@/constants";

/**
 * Search text, page size and current page for a todo list.
 * Changing the search or page size jumps back to page 1.
 */
export function useListControls() {
  const [query, setQuery] = useState("");
  const [pageSize, setPageSize] = useState<number>(TODO_DEFAULT_PAGE_SIZE);
  const [page, setPage] = useState(1);

  return {
    query,
    pageSize,
    page,
    setPage,
    setQuery: (value: string) => {
      setQuery(value);
      setPage(1);
    },
    setPageSize: (value: number) => {
      setPageSize(value);
      setPage(1);
    },
  };
}
