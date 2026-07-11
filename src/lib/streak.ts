import { addDays, todayKey } from "./dates";

/**
 * Computes current + longest streak from a set of distinct dates
 * (YYYY-MM-DD) that have at least one contribution.
 *
 * Current streak: consecutive days ending today OR yesterday (so a streak
 * isn't lost the moment the clock ticks past midnight before the user has
 * had a chance to complete today's habit). If the most recent active day
 * is older than yesterday, the streak is 0.
 */
export function computeStreaks(activeDateKeys: string[]): {
  current: number;
  longest: number;
} {
  if (activeDateKeys.length === 0) return { current: 0, longest: 0 };

  const daySet = new Set(activeDateKeys);
  const sorted = [...daySet].sort();

  // Longest streak: scan chronologically.
  let longest = 0;
  let running = 0;
  let prev: string | null = null;
  for (const day of sorted) {
    if (prev && addDays(prev, 1) === day) {
      running += 1;
    } else {
      running = 1;
    }
    longest = Math.max(longest, running);
    prev = day;
  }

  // Current streak: walk backwards from today (or yesterday) while days exist.
  const today = todayKey();
  const yesterday = addDays(today, -1);
  let anchor: string | null = null;
  if (daySet.has(today)) anchor = today;
  else if (daySet.has(yesterday)) anchor = yesterday;

  let current = 0;
  if (anchor) {
    let cursor = anchor;
    while (daySet.has(cursor)) {
      current += 1;
      cursor = addDays(cursor, -1);
    }
  }

  return { current, longest };
}
