import {
  REMINDER_MORNING_MIN_GAP_MINUTES,
  REMINDER_MORNING_MINUTES,
  REMINDER_OPTIONS,
  type RepeatMode,
  type ReminderOption,
} from "@/constants";
import { dateAt } from "@/lib/date";

type ReminderContext = {
  mode: RepeatMode;
  /** `YYYY-MM-DD` due date (one-time) or start date (repeating). */
  date: string;
  /** `HH:mm`, empty until chosen. */
  time: string;
  now: Date;
};

const toMinutes = (time: string) => {
  const [h, m] = time.split(":").map(Number);
  return h * 60 + m;
};

/** Mirrors be-todo `reminder-time.ts`: "morning at 9 AM" needs a due time >= 9:30, and a one-time reminder must still be in the future. */
export function availableReminderOptions({
  mode,
  date,
  time,
  now,
}: ReminderContext): ReminderOption[] {
  if (!time || (mode === "once" && !date)) return [];
  const due = mode === "once" ? dateAt(date, time) : null;

  return REMINDER_OPTIONS.filter((option) => {
    if (option.value === "morning") {
      const gap = toMinutes(time) - REMINDER_MORNING_MINUTES;
      if (gap < REMINDER_MORNING_MIN_GAP_MINUTES) return false;
      return !due || dateAt(date, "09:00").getTime() > now.getTime();
    }
    return (
      !due || due.getTime() - option.leadMinutes * 60_000 > now.getTime()
    );
  }).map((option) => option.value);
}
