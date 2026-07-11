import * as React from "react";
import { Grid3x3, ChevronLeft, ChevronRight } from "lucide-react";
import { useContributions } from "@/hooks/useContributions";
import { useHabits } from "@/hooks/useHabits";
import { useStreak } from "@/hooks/useStreak";
import { ContributionGraph } from "@/components/contributions/ContributionGraph";
import { DayDetailDialog } from "@/components/contributions/DayDetailDialog";
import { StreakFlame } from "@/components/common/StreakFlame";
import { EmptyState } from "@/components/common/EmptyState";
import { ErrorState } from "@/components/common/ErrorState";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { addMonths } from "@/lib/dates";

export default function Contributions() {
  const {
    data: contributions,
    isLoading,
    isError,
    refetch: refetchContributions,
  } = useContributions();
  const { data: habits } = useHabits();
  const { current, longest } = useStreak(contributions);
  const [selectedDay, setSelectedDay] = React.useState<string | null>(null);

  // The graph shows a rolling ~6-month window. `monthOffset` pages that
  // window back in time a month at a time; 0 always means "ending today".
  const [monthOffset, setMonthOffset] = React.useState(0);
  const graphWeeks = React.useMemo(() => {
    if (typeof window === "undefined") return 26;

    if (window.innerWidth < 400) return 18; // Small phones
    if (window.innerWidth < 640) return 22; // Normal phones

    return 26; // Tablets/Desktop
}, []);
  const endAnchor = React.useMemo(() => addMonths(new Date(), monthOffset), [monthOffset]);
  const isAtPresent = monthOffset === 0;
  const rangeLabel = React.useMemo(() => {
    const start = addMonths(endAnchor, -6);
    const fmt = (d: Date) => d.toLocaleDateString(undefined, { month: "short", year: "numeric" });
    return `${fmt(start)} – ${fmt(endAnchor)}`;
  }, [endAnchor]);

  const total = contributions?.length ?? 0;
  const hasError = isError && contributions === undefined;

  return (
    <div className="flex flex-col gap-4 sm:gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-xl font-semibold tracking-tight text-ink sm:text-2xl">Contributions</h1>
        <p className="text-sm leading-relaxed text-ink-muted">
          Every completed habit fills a square. Keep the chain going.
        </p>
      </div>

      <div className="rounded-lg border border-base-border bg-base-surface p-3 sm:p-5">
        <div className="mb-2.5 flex flex-col gap-2 sm:mb-5 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 sm:gap-x-6">
            <div>
              <p className="text-xs text-ink-muted">Current streak</p>
              {isLoading ? <Skeleton className="mt-1 h-5 w-10" /> : <StreakFlame count={current} />}
            </div>
            <div>
              <p className="text-xs text-ink-muted">Longest streak</p>
              {isLoading ? (
                <Skeleton className="mt-1 h-5 w-8" />
              ) : (
                <p className="font-mono tabular text-base font-semibold text-ink">{longest}</p>
              )}
            </div>
            <div>
              <p className="text-xs text-ink-muted">Total</p>
              {isLoading ? (
                <Skeleton className="mt-1 h-5 w-8" />
              ) : (
                <p className="font-mono tabular text-base font-semibold text-ink">{total}</p>
              )}
            </div>
          </div>
          <div className="flex items-center gap-2 text-[11px] text-ink-faint" aria-hidden="true">
            <span>Less</span>
            <span className="h-3 w-3 rounded-[3px] bg-grass-0 border border-base-border" />
            <span className="h-3 w-3 rounded-[3px] bg-grass-1" />
            <span className="h-3 w-3 rounded-[3px] bg-grass-2" />
            <span className="h-3 w-3 rounded-[3px] bg-grass-3" />
            <span className="h-3 w-3 rounded-[3px] bg-grass-4" />
            <span>More</span>
          </div>
        </div>

        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-0.5">
            <Button
              variant="ghost"
              size="icon"
              aria-label="Show earlier months"
              onClick={() => setMonthOffset((m) => m - 1)}
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              aria-label="Show later months"
              disabled={isAtPresent}
              onClick={() => setMonthOffset((m) => Math.min(0, m + 1))}
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </Button>
            <span className="ml-1.5 font-mono text-xs text-ink-muted sm:ml-2" aria-live="polite">
              {rangeLabel}
            </span>
          </div>
          {!isAtPresent && (
            <Button variant="link" size="sm" onClick={() => setMonthOffset(0)}>
              Jump to today
            </Button>
          )}
        </div>

        {hasError ? (
          <ErrorState
            title="Couldn't load your contributions"
            description="Check your connection and try again."
            onRetry={() => refetchContributions()}
          />
        ) : !isLoading && total === 0 ? (
          <EmptyState
            icon={Grid3x3}
            title="Your graph is empty"
            description="Complete a habit on the Home page and this square will light up."
          />
        ) : (
          <ContributionGraph
            contributions={contributions ?? []}
            weeks={graphWeeks}
            endAnchor={endAnchor}
            loading={isLoading}
            onSelectDay={setSelectedDay}
          />
        )}
      </div>

      <DayDetailDialog
        dateKey={selectedDay}
        onOpenChange={(open) => !open && setSelectedDay(null)}
        contributions={contributions ?? []}
        habits={habits ?? []}
      />
    </div>
  );
}
