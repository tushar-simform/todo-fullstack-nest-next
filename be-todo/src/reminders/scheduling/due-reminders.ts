import {
  REMINDER_GRACE_MINUTES,
  type ReminderOption,
} from '../../constants/index.js';
import {
  addDays,
  localParts,
  parseTimeOfDay,
  zonedInstant,
} from '../../common/time/zoned-time.js';
import { computeRemindAt } from './reminder-time.js';

const MS_PER_MINUTE = 60_000;

export type ReminderSchedule = {
  reminderOption: ReminderOption;
  isCompleted: boolean;
  dueAt: Date | null;
  repeatDays: number[];
  repeatTime: string | null;
  repeatStartDate: string | null;
};

export type DueReminder = {
  /** The due day (`YYYY-MM-DD`, user's calendar): with the todo id it identifies the reminder. */
  occurrenceDate: string;
  due: Date;
  remindAt: Date;
};

/**
 * Reminders due at `now`: the moment has passed by no more than the grace period
 * (longer means the server was down, so it is dropped, not sent late) and the todo
 * is not due yet. `completedDates` are the finished days of a repeating todo.
 */
export function findDueReminders(
  todo: ReminderSchedule,
  timeZone: string,
  now: Date,
  completedDates: ReadonlySet<string> = new Set(),
): DueReminder[] {
  const occurrences = occurrencesAround(todo, timeZone, now);
  const windowStart = now.getTime() - REMINDER_GRACE_MINUTES * MS_PER_MINUTE;

  const due: DueReminder[] = [];
  for (const occurrence of occurrences) {
    if (completedDates.has(occurrence.occurrenceDate)) continue;
    const remindAt = computeRemindAt(
      todo.reminderOption,
      occurrence.due,
      timeZone,
    );
    if (!remindAt) continue;
    const remindMs = remindAt.getTime();
    if (
      remindMs > windowStart &&
      remindMs <= now.getTime() &&
      occurrence.due.getTime() > now.getTime()
    ) {
      due.push({ ...occurrence, remindAt });
    }
  }
  return due;
}

function occurrencesAround(
  todo: ReminderSchedule,
  timeZone: string,
  now: Date,
): { occurrenceDate: string; due: Date }[] {
  if (todo.repeatDays.length === 0) {
    if (!todo.dueAt || todo.isCompleted) return [];
    return [
      {
        occurrenceDate: localParts(todo.dueAt, timeZone).date,
        due: todo.dueAt,
      },
    ];
  }
  if (!todo.repeatTime) return [];

  // A reminder can fall on the day before its occurrence (e.g. 15 min before 00:10).
  const today = localParts(now, timeZone).date;
  const minutes = parseTimeOfDay(todo.repeatTime);
  return [addDays(today, -1), today, addDays(today, 1)]
    .filter(
      (date) =>
        todo.repeatDays.includes(
          localParts(zonedInstant(date, 0, timeZone), timeZone).weekday,
        ) &&
        (!todo.repeatStartDate || date >= todo.repeatStartDate),
    )
    .map((date) => ({
      occurrenceDate: date,
      due: zonedInstant(date, minutes, timeZone),
    }));
}
