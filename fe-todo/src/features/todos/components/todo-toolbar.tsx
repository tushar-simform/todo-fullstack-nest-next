import { SearchIcon } from "@/components/ui/icons";
import { TextField } from "@/components/ui/text-field";
import {
  TODO_SEARCH_PLACEHOLDER,
  TODO_SORT_OPTIONS,
  type TodoSort,
} from "@/constants";

type TodoToolbarProps = {
  query: string;
  onQueryChange: (query: string) => void;
  sort: TodoSort;
  onSortChange: (sort: TodoSort) => void;
};

/** Search box with a sort picker beside it, shown above every list. */
export function TodoToolbar({
  query,
  onQueryChange,
  sort,
  onSortChange,
}: TodoToolbarProps) {
  return (
    <div className="flex items-center gap-3">
      <div className="relative min-w-0 flex-1">
        <SearchIcon className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
        <TextField
          type="search"
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
          placeholder={TODO_SEARCH_PLACEHOLDER}
          aria-label="Search todos"
          className="pl-10"
        />
      </div>
      <select
        value={sort}
        onChange={(e) => onSortChange(e.target.value as TodoSort)}
        aria-label="Sort todos"
        className="h-11 w-32 shrink-0 rounded-xl border border-border bg-surface-muted px-3 text-base text-foreground transition-all duration-200 focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/15 sm:w-auto sm:text-sm"
      >
        {TODO_SORT_OPTIONS.map(({ value, label }) => (
          <option key={value} value={value}>
            {label}
          </option>
        ))}
      </select>
    </div>
  );
}
