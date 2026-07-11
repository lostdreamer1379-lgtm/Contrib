// Local-calendar-day date helpers. We intentionally work with YYYY-MM-DD
// strings in the user's local timezone so "today's square" always matches
// the day the user experiences, not UTC.

export function toDateKey(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function todayKey(): string {
  return toDateKey(new Date());
}

export function addDays(key: string, delta: number): string {
  const [y, m, d] = key.split("-").map(Number);
  const date = new Date(y, m - 1, d);
  date.setDate(date.getDate() + delta);
  return toDateKey(date);
}

export function addMonths(date: Date, delta: number): Date {
  const d = new Date(date);
  d.setMonth(d.getMonth() + delta);
  return d;
}

export function isSameDay(a: string, b: string): boolean {
  return a === b;
}

export function formatFriendly(key: string): string {
  const [y, m, d] = key.split("-").map(Number);
  const date = new Date(y, m - 1, d);
  return date.toLocaleDateString(undefined, {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

export function greeting(): string {
  const h = new Date().getHours();
  if (h < 5) return "Still up?";
  if (h < 12) return "Good morning";
  if (h < 18) return "Good afternoon";
  return "Good evening";
}

/** Returns an array of the last `weeks` weeks of date keys, oldest first,
 * grouped as columns (weeks) of 7 rows (Sun-Sat), GitHub-graph style.
 * `endAnchor` (defaults to today) lets the caller page the window back
 * and forward through history a month at a time. */
export function buildGraphColumns(weeks: number, endAnchor?: Date): string[][] {
  const anchor = endAnchor ? new Date(endAnchor) : new Date();
  const end = new Date(anchor);
  // move end to the upcoming Saturday so the grid aligns to full weeks
  end.setDate(end.getDate() + (6 - end.getDay()));

  const totalDays = weeks * 7;
  const start = new Date(end);
  start.setDate(start.getDate() - (totalDays - 1));

  const days: string[] = [];
  const cursor = new Date(start);
  for (let i = 0; i < totalDays; i++) {
    days.push(toDateKey(cursor));
    cursor.setDate(cursor.getDate() + 1);
  }

  const grouped: string[][] = [];
  for (let i = 0; i < days.length; i += 7) {
    grouped.push(days.slice(i, i + 7));
  }
  return grouped;
}
