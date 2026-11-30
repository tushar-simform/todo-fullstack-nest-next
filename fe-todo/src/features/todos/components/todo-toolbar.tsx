import { SearchIcon } from "@/components/ui/icons";
import { TextField } from "@/components/ui/text-field";
import { TODO_SEARCH_PLACEHOLDER } from "@/constants";

type TodoToolbarProps = {
  query: string;
  onQueryChange: (query: string) => void;
};

/** Full-width search box shown above every list. */
export function TodoToolbar({ query, onQueryChange }: TodoToolbarProps) {
  return (
    <div className="relative">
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
  );
}
