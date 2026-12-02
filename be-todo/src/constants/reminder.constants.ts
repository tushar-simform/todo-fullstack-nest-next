export const TODO_REMINDERS_TABLE = 'todo_reminders';

export const REMINDER_OPTION = {
  fifteenMinutes: '15m',
  oneHour: '1h',
  /** 09:00 (the user's timezone) on the due day. */
  morning: 'morning',
} as const;
export type ReminderOption =
  (typeof REMINDER_OPTION)[keyof typeof REMINDER_OPTION];
export const REMINDER_OPTIONS = Object.values(REMINDER_OPTION);

export const REMINDER_LEAD_MINUTES = {
  [REMINDER_OPTION.fifteenMinutes]: 15,
  [REMINDER_OPTION.oneHour]: 60,
} as const;

/** "Morning" reminders go out at 9:00 local time (minutes after midnight). */
export const REMINDER_MORNING_MINUTES = 9 * 60;
/** A morning reminder needs at least this long before the due time, or it is pointless. */
export const REMINDER_MORNING_MIN_GAP_MINUTES = 30;
/** A reminder missed by more than this (server down) is dropped, not sent late. */
export const REMINDER_GRACE_MINUTES = 10;
/** One-time todos due further out than this can't have a reminder due yet. */
export const REMINDER_LOOKAHEAD_HOURS = 25;
