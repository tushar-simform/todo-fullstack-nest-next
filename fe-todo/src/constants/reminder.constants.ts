export type ReminderOption = "15m" | "1h" | "morning";

/** Keep in sync with be-todo `todo.constants.ts` (REMINDER_*). */
export const REMINDER_OPTIONS = [
  { value: "15m", label: "15 min before", leadMinutes: 15 },
  { value: "1h", label: "1 hour before", leadMinutes: 60 },
  { value: "morning", label: "Morning at 9 AM", leadMinutes: null },
] as const satisfies readonly {
  value: ReminderOption;
  label: string;
  leadMinutes: number | null;
}[];

export const REMINDER_MORNING_MINUTES = 9 * 60;
export const REMINDER_MORNING_MIN_GAP_MINUTES = 30;
