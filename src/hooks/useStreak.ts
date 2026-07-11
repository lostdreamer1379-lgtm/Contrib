import * as React from "react";
import { computeStreaks } from "@/lib/streak";
import type { Contribution } from "@/types/habit";

export function useStreak(contributions: Contribution[] | undefined) {
  return React.useMemo(() => {
    const days = [...new Set((contributions ?? []).map((c) => c.completed_date))];
    return computeStreaks(days);
  }, [contributions]);
}
