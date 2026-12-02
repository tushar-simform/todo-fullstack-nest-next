"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  TODO_EMPTY_COPY,
  TODO_SEARCH_DEBOUNCE_MS,
  TODO_SEARCH_EMPTY_COPY,
} from "@/constants";
import type { Page } from "../list-controls";
import { buildListHref } from "../list-query";
import { selectOccurrences } from "../occurrences";
import type { TodoListQuery, TodoPage } from "../types";
import { useNow } from "../use-now";
import { TodoList } from "./todo-list";
import { TodoPagination } from "./todo-pagination";
import { TodoToolbar } from "./todo-toolbar";
import { useTodos } from "./todos-provider";
import { TodosSkeleton } from "./todos-skeleton";

type AllTodosViewProps = {
  data: TodoPage;
  query: TodoListQuery;
};

export function AllTodosView({ data, query }: AllTodosViewProps) {
  const { todos, toggle, remove, openEdit } = useTodos();
  const router = useRouter();
  const pathname = usePathname();
  const now = useNow();
  const [searchText, setSearchText] = useState(query.search);

  const goTo = (next: Partial<TodoListQuery>) =>
    router.replace(buildListHref(pathname, { ...query, ...next }), {
      scroll: false,
    });

  useEffect(() => {
    const text = searchText.trim();
    if (text === query.search) return;
    const timer = setTimeout(
      () => goTo({ search: text, page: 1 }),
      TODO_SEARCH_DEBOUNCE_MS,
    );
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- goTo is rebuilt every render
  }, [searchText, query.search]);

  useEffect(() => {
    if (data.items.length === 0 && query.page > data.pageCount)
      goTo({ page: data.pageCount });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- goTo is rebuilt every render
  }, [data.items.length, data.pageCount, query.page]);

  if (now === null) return <TodosSkeleton />;

  const byId = new Map(todos.map((t) => [t.id, t]));
  const visible = data.items.flatMap((t) => byId.get(t.id) ?? []);
  const occurrences = selectOccurrences("all", visible, new Date(now));

  const from = (data.page - 1) * data.limit + 1;
  const page: Page<unknown> = {
    items: visible,
    page: data.page,
    pageCount: data.pageCount,
    total: data.total,
    from: visible.length ? from : 0,
    to: from + visible.length - 1,
  };

  const isSearching = query.search !== "";
  const hasTodos = isSearching || data.total > 0;

  return (
    <div className="flex flex-col gap-4">
      {hasTodos && (
        <TodoToolbar query={searchText} onQueryChange={setSearchText} />
      )}
      <TodoList
        occurrences={occurrences}
        empty={isSearching ? TODO_SEARCH_EMPTY_COPY : TODO_EMPTY_COPY.all}
        onToggle={toggle}
        onEdit={openEdit}
        onDelete={remove}
      />
      <TodoPagination
        page={page}
        pageSize={query.limit}
        onPageChange={(p) => goTo({ page: p })}
        onPageSizeChange={(limit) => goTo({ limit, page: 1 })}
      />
    </div>
  );
}
