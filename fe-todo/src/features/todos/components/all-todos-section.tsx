import { getTodoPage } from "../api";
import { parseListQuery } from "../list-query";
import { AllTodosView } from "./all-todos-view";

type AllTodosSectionProps = {
  /** The page's `searchParams` promise (`?q=&sort=&page=&limit=`). */
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

/** Server Component: reads the URL, asks the API for that page, renders the list. */
export async function AllTodosSection({ searchParams }: AllTodosSectionProps) {
  const query = parseListQuery(await searchParams);
  const data = await getTodoPage(query);
  return <AllTodosView data={data} query={query} />;
}
