import { z } from 'zod';
import {
  TIME_OF_DAY_PATTERN,
  TODO_DEFAULT_PAGE,
  TODO_DEFAULT_PAGE_SIZE,
  REMINDER_OPTIONS,
  TODO_DESCRIPTION_MAX_LENGTH,
  TODO_MAX_PAGE_SIZE,
  TODO_SEARCH_MAX_LENGTH,
  TODO_MESSAGES,
  TODO_TITLE_MAX_LENGTH,
  WEEKDAY_MAX,
  WEEKDAY_MIN,
  WEEKDAYS_PER_WEEK,
} from '../../constants/index.js';

/** ISO-8601 instant (with offset or Z) -> Date. */
const dueAtSchema = z.iso
  .datetime({ offset: true })
  .transform((v) => new Date(v));

/** Unique, sorted weekday numbers (0 = Sun ... 6 = Sat). */
const repeatDaysSchema = z
  .array(z.number().int().min(WEEKDAY_MIN).max(WEEKDAY_MAX))
  .max(WEEKDAYS_PER_WEEK)
  .transform((days) => [...new Set(days)].sort((a, b) => a - b));

const repeatTimeSchema = z.string().regex(TIME_OF_DAY_PATTERN);

/** Null = no reminder. Whether the option fits the due time is checked in `TodosService` (it needs the user's timezone). */
const reminderOptionSchema = z.enum(REMINDER_OPTIONS);

export const occurrenceDateSchema = z.iso.date();

/** Every todo needs a time: a dated one a specific time, a repeating one its time of day. */
const dueTimeRequiredIssue = (path: string) => ({
  code: 'custom' as const,
  message: TODO_MESSAGES.dueTimeRequired,
  path: [path],
});

const dueDateRequiredIssue = {
  code: 'custom' as const,
  message: TODO_MESSAGES.dueDateRequired,
  path: ['dueAt'],
};

export const createTodoSchema = z
  .object({
    title: z.string().trim().min(1).max(TODO_TITLE_MAX_LENGTH),
    description: z.string().trim().max(TODO_DESCRIPTION_MAX_LENGTH).optional(),
    dueAt: dueAtSchema.optional(),
    hasDueTime: z.boolean().optional(),
    repeatDays: repeatDaysSchema.optional(),
    repeatTime: repeatTimeSchema.nullable().optional(),
    repeatStartDate: z.iso.date().nullable().optional(),
    reminderOption: reminderOptionSchema.nullable().optional(),
  })
  .superRefine((v, ctx) => {
    if (!v.dueAt && !v.repeatDays?.length) ctx.addIssue(dueDateRequiredIssue);
    if (v.dueAt && !v.hasDueTime)
      ctx.addIssue(dueTimeRequiredIssue('hasDueTime'));
    if (v.repeatDays?.length && !v.repeatTime)
      ctx.addIssue(dueTimeRequiredIssue('repeatTime'));
  });

export const updateTodoSchema = z
  .object({
    title: z.string().trim().min(1).max(TODO_TITLE_MAX_LENGTH),
    description: z.string().trim().max(TODO_DESCRIPTION_MAX_LENGTH).nullable(),
    isCompleted: z.boolean(),
    dueAt: dueAtSchema.nullable(),
    hasDueTime: z.boolean(),
    repeatDays: repeatDaysSchema,
    repeatTime: repeatTimeSchema.nullable(),
    repeatStartDate: z.iso.date().nullable(),
    reminderOption: reminderOptionSchema.nullable(),
  })
  .partial()
  .refine((v) => Object.keys(v).length > 0, {
    message: TODO_MESSAGES.updateRequiresField,
  })
  .superRefine((v, ctx) => {
    // Clearing the date is only allowed while the todo repeats.
    if (v.dueAt === null && v.repeatDays?.length === 0) {
      ctx.addIssue(dueDateRequiredIssue);
    }
    if (v.dueAt && v.hasDueTime === false)
      ctx.addIssue(dueTimeRequiredIssue('hasDueTime'));
    if (v.repeatDays?.length && v.repeatTime === null)
      ctx.addIssue(dueTimeRequiredIssue('repeatTime'));
  });

export const todoIdSchema = z.uuid();

/** Query string of `GET /todos/page`. Numbers arrive as strings, so they are coerced. */
export const listTodosQuerySchema = z.object({
  search: z.string().trim().max(TODO_SEARCH_MAX_LENGTH).optional(),
  page: z.coerce.number().int().min(1).default(TODO_DEFAULT_PAGE),
  limit: z.coerce
    .number()
    .int()
    .min(1)
    .max(TODO_MAX_PAGE_SIZE)
    .default(TODO_DEFAULT_PAGE_SIZE),
});

export type CreateTodoDto = z.infer<typeof createTodoSchema>;
export type UpdateTodoDto = z.infer<typeof updateTodoSchema>;
export type ListTodosQuery = z.infer<typeof listTodosQuerySchema>;
