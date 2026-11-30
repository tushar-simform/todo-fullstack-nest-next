import type { Metadata } from "next";
import { Suspense } from "react";
import { AllTodosSection } from "@/features/todos/components/all-todos-section";
import { TodosSkeleton } from "@/features/todos/components/todos-skeleton";

export const metadata: Metadata = { title: "All" };

/**
 * Search, sort and pagination are server-side here: `?q=&sort=&page=&limit=` goes straight to the API.
 * The uncached fetch lives in its own Suspense boundary so navigating to this tab shows the
 * skeleton instantly instead of waiting on the API.
 */
export default function AllPage({ searchParams }: PageProps<"/all">) {
  return (
    <Suspense fallback={<TodosSkeleton />}>
      <AllTodosSection searchParams={searchParams} />
    </Suspense>
  );
}
