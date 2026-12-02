
const MS_PER_MINUTE = 60_000;

const formatters = new Map<string, Intl.DateTimeFormat>();
function formatterFor(timeZone: string): Intl.DateTimeFormat {
  let f = formatters.get(timeZone);
  if (!f) {
    f = new Intl.DateTimeFormat('en-CA', {
      timeZone,
      hourCycle: 'h23',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
    formatters.set(timeZone, f);
  }
  return f;
}

export function isValidTimeZone(timeZone: string): boolean {
  try {
    formatterFor(timeZone);
    return true;
  } catch {
    return false;
  }
}

export function localParts(instant: Date, timeZone: string) {
  const p: Record<string, string> = {};
  for (const { type, value } of formatterFor(timeZone).formatToParts(instant)) {
    p[type] = value;
  }
  const date = `${p.year}-${p.month}-${p.day}`;
  return {
    date,
    /** Minutes after local midnight. */
    minutes: Number(p.hour) * 60 + Number(p.minute),
    /** 0 = Sunday ... 6 = Saturday. */
    weekday: weekdayOf(date),
  };
}

export function weekdayOf(date: string): number {
  return new Date(`${date}T00:00:00Z`).getUTCDay();
}

export function addDays(date: string, days: number): string {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

export function parseTimeOfDay(time: string): number {
  const [h, m] = time.split(':');
  return Number(h) * 60 + Number(m);
}

function offsetMs(instantMs: number, timeZone: string): number {
  const p = localParts(new Date(instantMs), timeZone);
  const [y, mo, d] = p.date.split('-').map(Number);
  const asUtc = Date.UTC(y, mo - 1, d, 0, p.minutes);
  // Compare at minute precision (the formatter above ignores seconds).
  return asUtc - Math.floor(instantMs / MS_PER_MINUTE) * MS_PER_MINUTE;
}

export function zonedInstant(
  date: string,
  minutes: number,
  timeZone: string,
): Date {
  const [y, mo, d] = date.split('-').map(Number);
  const guess = Date.UTC(y, mo - 1, d, 0, minutes);
  // Two passes settle on the right offset, including across a DST change.
  const first = guess - offsetMs(guess, timeZone);
  return new Date(guess - offsetMs(first, timeZone));
}
