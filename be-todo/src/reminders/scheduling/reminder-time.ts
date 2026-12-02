import {
  REMINDER_LEAD_MINUTES,
  REMINDER_MORNING_MIN_GAP_MINUTES,
  REMINDER_MORNING_MINUTES,
  REMINDER_OPTION,
  type ReminderOption,
} from '../../constants/index.js';
import { localParts, zonedInstant } from '../../common/time/zoned-time.js';

const MS_PER_MINUTE = 60_000;

/**
 * When the reminder for an occurrence due at `due` goes out, or null when the option
 * does not fit (a morning reminder needs the due time at least 30 minutes after 09:00).
 */
export function computeRemindAt(
  option: ReminderOption,
  due: Date,
  timeZone: string,
): Date | null {
  if (option === REMINDER_OPTION.morning) {
    const { date } = localParts(due, timeZone);
    const remindAt = zonedInstant(date, REMINDER_MORNING_MINUTES, timeZone);
    const gapMinutes = (due.getTime() - remindAt.getTime()) / MS_PER_MINUTE;
    return gapMinutes >= REMINDER_MORNING_MIN_GAP_MINUTES ? remindAt : null;
  }
  return new Date(
    due.getTime() - REMINDER_LEAD_MINUTES[option] * MS_PER_MINUTE,
  );
}

/**
 * Whether `option` can be offered. One-time todos must also have a reminder moment
 * in the future; repeating ones depend only on time of day, so any occurrence works.
 */
export function isOptionAllowed(
  option: ReminderOption,
  due: Date,
  timeZone: string,
  { now, requireFuture }: { now: Date; requireFuture: boolean },
): boolean {
  const remindAt = computeRemindAt(option, due, timeZone);
  if (!remindAt) return false;
  return !requireFuture || remindAt.getTime() > now.getTime();
}
