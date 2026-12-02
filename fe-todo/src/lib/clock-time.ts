import { CLOCK } from "@/constants";

export type ClockTime = { hour24: number; minute: number };

export function parseTime(value: string): ClockTime {
  const [h, m] = (value || CLOCK.defaultTime).split(":").map(Number);
  return { hour24: h || 0, minute: m || 0 };
}

export function formatTime({ hour24, minute }: ClockTime): string {
  return `${String(hour24).padStart(2, "0")}:${String(minute).padStart(2, "0")}`;
}

export function to12Hour(hour24: number) {
  return { hour12: hour24 % 12 || 12, isPm: hour24 >= 12 };
}

export function from12Hour(hour12: number, isPm: boolean): number {
  return (hour12 % 12) + (isPm ? 12 : 0);
}

export function displayTime(value: string): string {
  const { hour24, minute } = parseTime(value);
  const { hour12, isPm } = to12Hour(hour24);
  return `${hour12}:${String(minute).padStart(2, "0")} ${isPm ? "PM" : "AM"}`;
}

/** Degrees clockwise from 12 o'clock for a point relative to the centre. */
export function angleFromPoint(dx: number, dy: number): number {
  const deg = (Math.atan2(dx, -dy) * 180) / Math.PI;
  return (deg + 360) % 360;
}
