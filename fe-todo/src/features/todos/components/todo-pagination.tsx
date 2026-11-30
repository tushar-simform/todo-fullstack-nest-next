import { IconButton } from "@/components/ui/icon-button";
import { ChevronLeftIcon, ChevronRightIcon } from "@/components/ui/icons";
import { TODO_PAGE_SIZE_OPTIONS, TODO_PAGINATION_MIN_TOTAL } from "@/constants";
import type { Page } from "../list-controls";

type TodoPaginationProps = {
  page: Page<unknown>;
  pageSize: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (pageSize: number) => void;
};

/** Centered pager: previous / "Page 1 of 3" / next, "1-5 of 12" and the per-page picker. Hidden for small lists. */
export function TodoPagination({
  page,
  pageSize,
  onPageChange,
  onPageSizeChange,
}: TodoPaginationProps) {
  if (page.total <= TODO_PAGINATION_MIN_TOTAL) return null;

  return (
    <nav
      aria-label="Pagination"
      className="flex flex-col items-center gap-3 pt-2 text-sm text-muted"
    >
      <div className="flex items-center gap-3">
        <IconButton
          label="Previous page"
          disabled={page.page === 1}
          onClick={() => onPageChange(page.page - 1)}
        >
          <ChevronLeftIcon />
        </IconButton>
        <span className="tabular-nums">
          Page {page.page} of {page.pageCount}
        </span>
        <IconButton
          label="Next page"
          disabled={page.page === page.pageCount}
          onClick={() => onPageChange(page.page + 1)}
        >
          <ChevronRightIcon />
        </IconButton>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2">
        <span className="tabular-nums">
          {page.from}-{page.to} of {page.total}
        </span>
        <label className="flex items-center gap-2">
          Per page
          <select
            value={pageSize}
            onChange={(e) => onPageSizeChange(Number(e.target.value))}
            aria-label="Todos per page"
            className="h-10 rounded-xl border border-border bg-surface-muted px-3 text-base text-foreground transition-all duration-200 focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/15 sm:text-sm"
          >
            {TODO_PAGE_SIZE_OPTIONS.map((size) => (
              <option key={size} value={size}>
                {size}
              </option>
            ))}
          </select>
        </label>
      </div>
    </nav>
  );
}
