"use client";

import { TODO_EMPTY_COPY, TODO_SEARCH_EMPTY_COPY } from "@/constants";
import { formatDayHeading, parseDateKey } from "@/lib/date";
import { filterBySearch, paginate, sortOccurrences } from "../list-controls";
import { selectOccurrences } from "../occurrences";
import type { Occurrence, TodoView } from "../types";
import { useListControls } from "../use-list-controls";
import { useNow } from "../use-now";
import { TodoList } from "./todo-list";
import { TodoPagination } from "./todo-pagination";
import { TodoToolbar } from "./todo-toolbar";
import { useTodos } from "./todos-provider";
import { TodosSkeleton } from "./todos-skeleton";

/** Group occurrences by calendar day, keeping order. */
function groupByDay(items: Occurrence[]) {
  const groups = new Map<string, Occurrence[]>();
  for (const item of items) {
    const key = item.dateKey ?? "none";
    groups.set(key, [...(groups.get(key) ?? []), item]);
  }
  return [...groups];
}

/** One tab's content, derived from the shared todo list. */
export function TodoView({ view }: { view: TodoView }) {
  const { todos, toggle, remove, openEdit } = useTodos();
  const now = useNow();
  const controls = useListControls();
  if (now === null) return <TodosSkeleton />;

  const current = new Date(now);
  const items = selectOccurrences(view, todos, current);
  const isSearching = controls.query.trim() !== "";

  // Search, sort, then paginate, so page counts always reflect the matches.
  const page = paginate(
    sortOccurrences(filterBySearch(items, controls.query), controls.sort),
    controls.page,
    controls.pageSize,
  );
  const empty = isSearching ? TODO_SEARCH_EMPTY_COPY : TODO_EMPTY_COPY[view];
  const list = { onToggle: toggle, onEdit: openEdit, onDelete: remove, empty };

  return (
    <div className="flex flex-col gap-4">
      {items.length > 0 && (
        <TodoToolbar
          query={controls.query}
          onQueryChange={controls.setQuery}
          sort={controls.sort}
          onSortChange={controls.setSort}
        />
      )}

      {view === "upcoming" && page.items.length > 0 ? (
        <div className="flex flex-col gap-6">
          {groupByDay(page.items).map(([dateKey, group]) => (
            <section
              key={dateKey}
              className="animate-fade-up flex flex-col gap-3"
            >
              <h2 className="text-sm font-semibold uppercase tracking-wide text-muted">
                {dateKey === "none"
                  ? "No date"
                  : formatDayHeading(parseDateKey(dateKey), current)}
              </h2>
              <TodoList occurrences={group} {...list} />
            </section>
          ))}
        </div>
      ) : (
        <TodoList occurrences={page.items} {...list} />
      )}

      <TodoPagination
        page={page}
        pageSize={controls.pageSize}
        onPageChange={controls.setPage}
        onPageSizeChange={controls.setPageSize}
      />
    </div>
  );
}
