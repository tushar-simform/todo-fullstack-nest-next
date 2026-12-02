import { z } from "zod";
import {
  MESSAGES,
  REMINDER_OPTIONS,
  TODO_DESCRIPTION_MAX_LENGTH,
  TODO_TITLE_MAX_LENGTH,
  type RepeatMode,
} from "@/constants";

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;

const titleSchema = z
  .string()
  .trim()
  .min(1, MESSAGES.titleRequired)
  .max(TODO_TITLE_MAX_LENGTH, MESSAGES.titleTooLong);

const descriptionSchema = z
  .string()
  .trim()
  .max(TODO_DESCRIPTION_MAX_LENGTH, MESSAGES.descriptionTooLong);

const reminderSchema = z.enum(
  REMINDER_OPTIONS.map((o) => o.value) as [
    (typeof REMINDER_OPTIONS)[number]["value"],
    ...(typeof REMINDER_OPTIONS)[number]["value"][],
  ],
  { error: MESSAGES.reminderNotAllowed },
);

const weekdaySchema = z.number().int().min(0).max(6);

export const todoFormSchema = z
  .object({
    title: titleSchema,
    description: descriptionSchema,
    mode: z.enum(["once", "repeat"] satisfies RepeatMode[]),
    date: z.string().regex(DATE_PATTERN, MESSAGES.dueDateRequired),
    time: z
      .string()
      .min(1, MESSAGES.timeRequired)
      .regex(TIME_PATTERN, MESSAGES.invalidTime),
    days: z.array(weekdaySchema),
  })
  .superRefine((form, ctx) => {
    if (form.mode === "repeat" && form.days.length === 0) {
      ctx.addIssue({
        code: "custom",
        message: MESSAGES.invalidRepeat,
        path: ["days"],
      });
    }
  });

export type TodoFormValues = z.input<typeof todoFormSchema>;
export type TodoFormErrors = Partial<Record<keyof TodoFormValues, string>>;

export function fieldErrors(error: z.ZodError): TodoFormErrors {
  const errors: TodoFormErrors = {};
  for (const issue of error.issues) {
    const key = issue.path[0] as keyof TodoFormValues;
    errors[key] ??= issue.message;
  }
  return errors;
}

export const todoInputSchema = z
  .object({
    title: titleSchema,
    description: descriptionSchema.optional(),
    dueAt: z.iso
      .datetime({ offset: true, error: MESSAGES.invalidDueDate })
      .nullish(),
    hasDueTime: z.boolean().optional(),
    repeatDays: z
      .array(weekdaySchema, { error: MESSAGES.invalidRepeat })
      .optional(),
    repeatTime: z.string().regex(TIME_PATTERN, MESSAGES.invalidTime).nullish(),
    repeatStartDate: z.string().regex(DATE_PATTERN).nullish(),
    reminderOption: reminderSchema.nullish(),
  })
  .superRefine((input, ctx) => {
    if (input.dueAt && !input.hasDueTime) {
      ctx.addIssue({ code: "custom", message: MESSAGES.timeRequired, path: ["hasDueTime"] });
    }
    if (input.repeatDays?.length && !input.repeatTime) {
      ctx.addIssue({ code: "custom", message: MESSAGES.timeRequired, path: ["repeatTime"] });
    }
    if (!input.dueAt && !input.repeatDays?.length) {
      ctx.addIssue({
        code: "custom",
        message: MESSAGES.dueDateRequired,
        path: ["dueAt"],
      });
    }
  });
