import { Checkbox } from "@/components/ui/checkbox";
import { BellIcon } from "@/components/ui/icons";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { REMINDER_OPTIONS, type ReminderOption } from "@/constants";

type ReminderFieldProps = {
  remind: boolean;
  onRemindChange: (remind: boolean) => void;
  choices: ReminderOption[];
  selected: ReminderOption | null;
  onSelect: (option: ReminderOption) => void;
  repeating: boolean;
  hasTime: boolean;
};

export function ReminderField({
  remind,
  onRemindChange,
  choices,
  selected,
  onSelect,
  repeating,
  hasTime,
}: ReminderFieldProps) {
  const unavailable = choices.length === 0;
  const options = REMINDER_OPTIONS.filter((o) => choices.includes(o.value)).map(
    ({ value, label }) => ({ value, label }),
  );

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center gap-2 text-sm font-medium">
        <Checkbox
          checked={remind && !unavailable}
          onChange={onRemindChange}
          label="Remind me by email"
          disabled={unavailable}
        />
        <BellIcon />
        <span>Remind me by email</span>
      </div>
      {unavailable ? (
        <p className="text-xs text-muted">
          {hasTime
            ? "It's too close to the due time for a reminder. Pick a later time."
            : "Choose a time to set a reminder."}
        </p>
      ) : (
        remind &&
        selected && (
          <div className="animate-fade-in flex flex-col gap-1">
            <SegmentedControl
              label="Remind me"
              options={options}
              value={selected}
              onChange={onSelect}
            />
            {repeating && (
              <p className="text-xs text-muted">
                Sent on every repeat day, at the same time.
              </p>
            )}
          </div>
        )
      )}
    </div>
  );
}
