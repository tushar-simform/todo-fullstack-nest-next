"use client";

import { useId, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Chip } from "@/components/ui/chip";
import { Field } from "@/components/ui/field";
import { PickerField } from "@/components/ui/picker-field";
import { TimePicker } from "@/components/ui/time-picker";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { TextArea, TextField } from "@/components/ui/text-field";
import {
  REPEAT_MODE_OPTIONS,
  TODO_DESCRIPTION_MAX_LENGTH,
  TODO_QUICK_DATES,
  TODO_TITLE_MAX_LENGTH,
  WEEKDAY_PRESETS,
  WEEKDAYS,
  type ReminderOption,
  type RepeatMode,
} from "@/constants";
import {
  addDays,
  buildDueAt,
  toDateInput,
  toDateKey,
  toTimeInput,
} from "@/lib/date";
import { isRecurring } from "../occurrences";
import { ReminderField } from "@/features/reminders/components/reminder-field";
import { availableReminderOptions } from "@/features/reminders/available-options";
import { sameDays } from "../repeat";
import { fieldErrors, todoFormSchema, type TodoFormErrors } from "../schema";
import type { Todo, TodoInput } from "../types";

type TodoFormProps = {
  todo?: Todo;
  onSubmit: (input: TodoInput) => void;
  onCancel: () => void;
};

function initialSchedule(todo?: Todo) {
  const today = toDateKey(new Date());
  if (todo && isRecurring(todo)) {
    return {
      mode: "repeat" as RepeatMode,
      date: todo.repeatStartDate ?? today,
      time: todo.repeatTime ?? "",
    };
  }
  if (todo?.dueAt) {
    const due = new Date(todo.dueAt);
    return {
      mode: "once" as RepeatMode,
      date: toDateInput(due),
      time: todo.hasDueTime ? toTimeInput(due) : "",
    };
  }
  return { mode: "once" as RepeatMode, date: todo ? "" : today, time: "" };
}

export function TodoForm({ todo, onSubmit, onCancel }: TodoFormProps) {
  const id = useId();
  const initial = initialSchedule(todo);
  const [title, setTitle] = useState(todo?.title ?? "");
  const [description, setDescription] = useState(todo?.description ?? "");
  const [mode, setMode] = useState<RepeatMode>(initial.mode);
  const [date, setDate] = useState(initial.date);
  const [time, setTime] = useState(initial.time);
  const [days, setDays] = useState<number[]>(todo?.repeatDays ?? []);
  const [remind, setRemind] = useState(Boolean(todo?.reminderOption));
  const [reminder, setReminder] = useState<ReminderOption>(
    todo?.reminderOption ?? "15m",
  );

  const [errors, setErrors] = useState<TodoFormErrors>({});

  const repeating = mode === "repeat";

  const reminderChoices = availableReminderOptions({
    mode,
    date,
    time,
    now: new Date(),
  });
  const selectedReminder = reminderChoices.includes(reminder)
    ? reminder
    : (reminderChoices[0] ?? null);

  function handleModeChange(next: RepeatMode) {
    setMode(next);
    if (next === "repeat" && !date) setDate(toDateInput(new Date()));
  }

  function toggleDay(day: number) {
    setErrors((current) => ({ ...current, days: undefined }));
    setDays((current) =>
      current.includes(day)
        ? current.filter((d) => d !== day)
        : [...current, day],
    );
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const parsed = todoFormSchema.safeParse({
      title,
      description,
      mode,
      date,
      time,
      days,
    });
    if (!parsed.success) {
      setErrors(fieldErrors(parsed.error));
      return;
    }
    const base = {
      title: parsed.data.title,
      description: parsed.data.description,
    };
    onSubmit(
      repeating
        ? {
            ...base,
            dueAt: null,
            hasDueTime: false,
            repeatDays: [...days].sort((a, b) => a - b),
            repeatTime: time,
            repeatStartDate: date || toDateKey(new Date()),
            reminderOption: remind ? selectedReminder : null,
          }
        : {
            ...base,
            dueAt: buildDueAt(date, time || null),
            hasDueTime: true,
            repeatDays: [],
            repeatTime: null,
            repeatStartDate: null,
            reminderOption: remind ? selectedReminder : null,
          },
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
      <Field label="Title" htmlFor={`${id}-title`} error={errors.title}>
        <TextField
          id={`${id}-title`}
          autoFocus
          value={title}
          onChange={(e) => {
            setTitle(e.target.value);
            setErrors((current) => ({ ...current, title: undefined }));
          }}
          aria-invalid={Boolean(errors.title)}
          placeholder="What needs to be done?"
          maxLength={TODO_TITLE_MAX_LENGTH}
          autoComplete="off"
        />
      </Field>

      <Field label="Details (optional)" htmlFor={`${id}-description`}>
        <TextArea
          id={`${id}-description`}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={3}
          maxLength={TODO_DESCRIPTION_MAX_LENGTH}
        />
      </Field>

      <SegmentedControl
        label="Schedule type"
        options={[...REPEAT_MODE_OPTIONS]}
        value={mode}
        onChange={handleModeChange}
      />

      {repeating && (
        <div className="animate-fade-in flex flex-col gap-2">
          <span className="text-sm font-medium text-muted">Repeat on</span>
          <div
            className="flex flex-wrap gap-2"
            role="group"
            aria-label="Repeat on weekdays"
          >
            {WEEKDAYS.map(({ value, short }) => (
              <Chip
                key={value}
                active={days.includes(value)}
                onClick={() => toggleDay(value)}
              >
                {short}
              </Chip>
            ))}
          </div>
          <div className="flex flex-wrap gap-2">
            {WEEKDAY_PRESETS.map(({ label, days: presetDays }) => (
              <Chip
                key={label}
                active={sameDays(days, presetDays)}
                onClick={() => setDays([...presetDays])}
                className="border-dashed"
              >
                {label}
              </Chip>
            ))}
          </div>
        </div>
      )}

      <div className="flex flex-col gap-2">
        <div className="grid grid-cols-2 gap-3">
          <Field
            label={repeating ? "Starts on" : "Due date"}
            htmlFor={`${id}-date`}
            error={errors.date}
          >
            <PickerField
              id={`${id}-date`}
              type="date"
              value={date}
              onChange={(e) => {
                setDate(e.target.value);
                setErrors((current) => ({ ...current, date: undefined }));
              }}
              aria-invalid={Boolean(errors.date)}
            />
          </Field>
          <Field
            label={repeating ? "Time of day" : "Time"}
            htmlFor={`${id}-time`}
            error={errors.time}
          >
            <TimePicker
              id={`${id}-time`}
              value={time}
              onChange={(next) => {
                setTime(next);
                setErrors((current) => ({ ...current, time: undefined }));
              }}
              invalid={Boolean(errors.time)}
            />
          </Field>
        </div>
        {!repeating && (
          <div className="flex flex-wrap gap-2">
            {TODO_QUICK_DATES.map(({ label, daysFromToday }) => (
              <Chip
                key={label}
                active={
                  date === toDateInput(addDays(new Date(), daysFromToday))
                }
                onClick={() =>
                  setDate(toDateInput(addDays(new Date(), daysFromToday)))
                }
              >
                {label}
              </Chip>
            ))}
          </div>
        )}
      </div>

      <ReminderField
        remind={remind}
        onRemindChange={setRemind}
        choices={reminderChoices}
        selected={selectedReminder}
        onSelect={setReminder}
        repeating={repeating}
        hasTime={Boolean(time)}
      />

      <div className="mt-2 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="min-h-4 text-xs text-muted" aria-live="polite">
          {errors.days ?? ""}
        </p>
        <div className="flex gap-2 *:flex-1 sm:*:flex-none">
          <Button variant="ghost" onClick={onCancel}>
            Cancel
          </Button>
          <Button type="submit">{todo ? "Save changes" : "Add todo"}</Button>
        </div>
      </div>
    </form>
  );
}
