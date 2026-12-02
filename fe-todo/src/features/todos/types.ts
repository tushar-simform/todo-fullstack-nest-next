import type { ReminderOption } from "@/constants";

export type Todo = {
  id: string;
  title: string;
  description: string | null;
  isCompleted: boolean;
  /** ISO instant, or null when the todo has no due date. */
  dueAt: string | null;
  hasDueTime: boolean;
  /** Weekdays (0 = Sun ... 6 = Sat) a repeating todo occurs on. Empty = one-time. */
  repeatDays: number[];
  /** Local time of day `HH:mm` for repeating todos (null = all day). */
  repeatTime: string | null;
  /** First day (`YYYY-MM-DD`) a repeating todo applies. */
  repeatStartDate: string | null;
  reminderOption: ReminderOption | null;
  /** Days (`YYYY-MM-DD`) a repeating todo was completed on. */
  completedDates: string[];
  createdAt: string;
  updatedAt: string;
};

export type TodoInput = {
  title: string;
  description?: string;
  dueAt?: string | null;
  hasDueTime?: boolean;
  repeatDays?: number[];
  repeatTime?: string | null;
  repeatStartDate?: string | null;
  reminderOption?: ReminderOption | null;
};

export type DueBucket = "overdue" | "today" | "tomorrow" | "upcoming";

export type TodoView = "today" | "all" | "due" | "upcoming" | "done";

export type Occurrence = {
  key: string;
  todo: Todo;
  /** Local calendar day `YYYY-MM-DD`; null for todos without a date. */
  dateKey: string | null;
  dueAt: Date | null;
  hasTime: boolean;
  isCompleted: boolean;
  sortAt: Date;
};

export type TodoPage = {
  items: Todo[];
  total: number;
  page: number;
  limit: number;
  pageCount: number;
};

export type TodoListQuery = {
  search: string;
  page: number;
  limit: number;
};

export type ActionResult = { ok: true } | { ok: false; error: string };
