import type { ReminderOption } from '../../constants/index.js';
import {
  localParts,
  parseTimeOfDay,
  zonedInstant,
} from '../../common/time/zoned-time.js';
import { isOptionAllowed } from './reminder-time.js';

export type ReminderCandidate = {
  dueAt: Date | null;
  repeatDays: number[];
  repeatTime: string | null;
  reminderOption: ReminderOption | null;
};

export type ReminderProblem = 'time-required' | 'not-allowed';

/**
 * Why a todo's reminder can't be saved, or null when fine (or off). One-time todos
 * need a due time and a future reminder moment; repeating ones need a time of day.
 */
export function reminderProblem(
  todo: ReminderCandidate,
  timeZone: string,
  now: Date,
): ReminderProblem | null {
  if (!todo.reminderOption) return null;

  const repeating = todo.repeatDays.length > 0;
  const due = repeating
    ? todo.repeatTime
      ? zonedInstant(
          localParts(now, timeZone).date,
          parseTimeOfDay(todo.repeatTime),
          timeZone,
        )
      : null
    : todo.dueAt;
  if (!due) return 'time-required';

  const fits = isOptionAllowed(todo.reminderOption, due, timeZone, {
    now,
    requireFuture: !repeating,
  });
  return fits ? null : 'not-allowed';
}
