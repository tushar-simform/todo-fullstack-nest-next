import { BellIcon } from "@/components/ui/icons";
import { REMINDER_OPTIONS, type ReminderOption } from "@/constants";

export function ReminderBadge({ option }: { option: ReminderOption }) {
  const label = REMINDER_OPTIONS.find((o) => o.value === option)?.label;
  return (
    <span
      title="Email reminder"
      className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-primary/10 px-2.5 py-1 text-xs font-medium text-primary"
    >
      <BellIcon />
      {label}
    </span>
  );
}
