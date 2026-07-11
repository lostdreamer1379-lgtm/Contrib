import * as React from "react";
import { Flame, Trophy, Grid3x3, ListChecks, CalendarDays } from "lucide-react";
import { useContributions } from "@/hooks/useContributions";
import { useHabits } from "@/hooks/useHabits";
import { useStreak } from "@/hooks/useStreak";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { ErrorState } from "@/components/common/ErrorState";

const StatCard = React.memo(function StatCard({
  icon: Icon,
  label,
  value,
  accent,
}: {
  icon: React.ElementType;
  label: string;
  value: React.ReactNode;
  accent?: boolean;
}) {
  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between space-y-0 pb-0">
        <CardTitle>{label}</CardTitle>
        <Icon className={accent ? "h-4 w-4 text-ember" : "h-4 w-4 text-ink-faint"} aria-hidden="true" />
      </CardHeader>
      <CardContent>
        <p className="font-mono tabular text-3xl font-semibold text-ink">{value}</p>
      </CardContent>
    </Card>
  );
});

export default function Statistics() {
  const {
    data: contributions,
    isLoading: cLoading,
    isError: cError,
    refetch: refetchContributions,
  } = useContributions();
  const { data: habits, isLoading: hLoading, isError: hError, refetch: refetchHabits } = useHabits();
  const { current, longest } = useStreak(contributions);

  const loading = cLoading || hLoading;
  const hasError = (cError || hError) && contributions === undefined && habits === undefined;

  const total = contributions?.length ?? 0;
  const thisMonth = React.useMemo(() => {
    const now = new Date();
    const prefix = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
    return (contributions ?? []).filter((c) => c.completed_date.startsWith(prefix)).length;
  }, [contributions]);

  return (
    <div className="flex flex-col gap-5 sm:gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-xl font-semibold tracking-tight text-ink sm:text-2xl">Statistics</h1>
        <p className="text-sm leading-relaxed text-ink-muted">A quick look at your consistency.</p>
      </div>

      {loading ? (
        <div className="grid grid-cols-2 gap-2.5 sm:gap-3 sm:grid-cols-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-[92px] w-full sm:h-[104px]" />
          ))}
        </div>
      ) : hasError ? (
        <ErrorState
          onRetry={() => {
            refetchContributions();
            refetchHabits();
          }}
        />
      ) : (
        <div className="grid grid-cols-2 gap-2.5 sm:gap-3 sm:grid-cols-3">
          <StatCard icon={Flame} label="Current streak" value={current} accent />
          <StatCard icon={Trophy} label="Longest streak" value={longest} />
          <StatCard icon={Grid3x3} label="Total contributions" value={total} />
          <StatCard icon={ListChecks} label="Total habits" value={habits?.length ?? 0} />
          <StatCard icon={CalendarDays} label="This month" value={thisMonth} />
        </div>
      )}
    </div>
  );
}
