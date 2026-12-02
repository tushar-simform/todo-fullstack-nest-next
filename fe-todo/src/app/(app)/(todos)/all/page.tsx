import type { Metadata } from "next";
import { Suspense } from "react";
import { AllTodosSection } from "@/features/todos/components/all-todos-section";
import { TodosSkeleton } from "@/features/todos/components/todos-skeleton";

export const metadata: Metadata = { title: "All" };

/** The uncached fetch sits in its own Suspense boundary so this tab shows the skeleton instantly. */
export default function AllPage({ searchParams }: PageProps<"/all">) {
  return (
    <Suspense fallback={<TodosSkeleton />}>
      <AllTodosSection searchParams={searchParams} />
    </Suspense>
  );
}
