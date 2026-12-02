import { getTodoPage } from "../api";
import { parseListQuery } from "../list-query";
import { AllTodosView } from "./all-todos-view";

type AllTodosSectionProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export async function AllTodosSection({ searchParams }: AllTodosSectionProps) {
  const query = parseListQuery(await searchParams);
  const data = await getTodoPage(query);
  return <AllTodosView data={data} query={query} />;
}
