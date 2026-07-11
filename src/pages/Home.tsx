import * as React from "react";
import { Link } from "react-router-dom";
import { AnimatePresence } from "framer-motion";
import { Plus, Sparkles, ArrowUpRight } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useProfile } from "@/hooks/useProfile";
import { useHabits, useCreateHabit, useUpdateHabit, useDeleteHabit } from "@/hooks/useHabits";
import { useContributions, useCompleteHabit } from "@/hooks/useContributions";
import { useStreak } from "@/hooks/useStreak";
import { greeting, todayKey } from "@/lib/dates";
import { HabitCard } from "@/components/habits/HabitCard";
import { HabitFormDialog } from "@/components/habits/HabitFormDialog";
import { ConfirmDialog } from "@/components/common/ConfirmDialog";
import { EmptyState } from "@/components/common/EmptyState";
import { ErrorState } from "@/components/common/ErrorState";
import { StreakFlame } from "@/components/common/StreakFlame";
import { ContributionGraph } from "@/components/contributions/ContributionGraph";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import type { Habit } from "@/types/habit";

export default function Home() {
  const { user } = useAuth();
  const { data: profile } = useProfile();
  const {
    data: habits,
    isLoading: habitsLoading,
    isError: habitsError,
    refetch: refetchHabits,
  } = useHabits();
  const { data: contributions, isLoading: contribLoading } = useContributions();
  const { current } = useStreak(contributions);

  const createHabit = useCreateHabit();
  const updateHabit = useUpdateHabit();
  const deleteHabit = useDeleteHabit();
  const completeHabit = useCompleteHabit();

  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [editingHabit, setEditingHabit] = React.useState<Habit | null>(null);
  const [pendingId, setPendingId] = React.useState<string | null>(null);
  const [habitToDelete, setHabitToDelete] = React.useState<Habit | null>(null);

  const today = todayKey();
  const completedTodaySet = React.useMemo(
    () => new Set((contributions ?? []).filter((c) => c.completed_date === today).map((c) => c.habit_id)),
    [contributions, today]
  );

  const todayCount = completedTodaySet.size;
  const totalHabits = habits?.length ?? 0;
  const displayName = profile?.username ?? user?.email?.split("@")[0] ?? "there";
  const loading = habitsLoading || contribLoading;

  // Stable callbacks so HabitCard (wrapped in React.memo) only re-renders
  // when its own props actually change, not on every Home render.
  const handleComplete = React.useCallback(
    async (habitId: string) => {
      setPendingId(habitId);
      try {
        await completeHabit.mutateAsync(habitId);
      } finally {
        setPendingId(null);
      }
    },
    [completeHabit]
  );

  const handleEditHabit = React.useCallback((habit: Habit) => {
    setEditingHabit(habit);
    setDialogOpen(true);
  }, []);

  const handleRequestDelete = React.useCallback(
    (id: string) => {
      const habit = habits?.find((h) => h.id === id) ?? null;
      setHabitToDelete(habit);
    },
    [habits]
  );

  const handleCreate = async (values: { title: string; category: string; icon: string; color: string }) => {
    if (editingHabit) {
      await updateHabit.mutateAsync({ id: editingHabit.id, ...values });
    } else {
      await createHabit.mutateAsync(values);
    }
    setEditingHabit(null);
  };

  return (
    <div className="flex flex-col gap-6 sm:gap-8">
      {/* Greeting */}
      <div className="flex flex-col gap-0.5 sm:gap-1">
        <p className="text-sm text-ink-muted">
          {new Date().toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" })}
        </p>
        <h1 className="text-xl font-semibold leading-snug tracking-tight text-ink sm:text-2xl">
          {greeting()}, <span className="break-words">{displayName}</span>
        </h1>
      </div>

      {/* Progress + streak */}
      <div className="grid grid-cols-2 gap-2.5 sm:gap-3 sm:grid-cols-3">
        {loading ? (
          <>
            <Skeleton className="h-[72px] w-full sm:h-[76px]" />
            <Skeleton className="h-[72px] w-full sm:h-[76px]" />
            <Skeleton className="col-span-2 h-[72px] w-full sm:col-span-1 sm:h-[76px]" />
          </>
        ) : (
          <>
            <div className="rounded-lg border border-base-border bg-base-surface p-3.5 sm:p-4">
              <p className="text-xs text-ink-muted">Current streak</p>
              <div className="mt-1.5">
                <StreakFlame count={current} size="lg" />
              </div>
            </div>
            <div className="rounded-lg border border-base-border bg-base-surface p-3.5 sm:p-4">
              <p className="text-xs text-ink-muted">Today's progress</p>
              <p className="mt-1.5 font-mono tabular text-2xl font-semibold text-ink sm:text-3xl">
                {todayCount}
                <span className="text-base text-ink-faint sm:text-lg">/{totalHabits}</span>
              </p>
            </div>
            <div className="col-span-2 flex items-center gap-3 rounded-lg border border-base-border bg-base-surface p-3.5 sm:col-span-1 sm:p-4">
              {todayCount > 0 && todayCount === totalHabits && totalHabits > 0 ? (
                <>
                  <Sparkles className="h-5 w-5 shrink-0 text-ember" aria-hidden="true" />
                  <p className="text-sm text-ink">Today's square is filled. Nicely done.</p>
                </>
              ) : (
                <p className="text-sm text-ink-muted">
                  {totalHabits === 0
                    ? "Add a habit to get started."
                    : `${totalHabits - todayCount} habit${totalHabits - todayCount === 1 ? "" : "s"} left to fill today's square.`}
                </p>
              )}
            </div>
          </>
        )}
      </div>

      {/* Contribution graph preview */}
      {(loading || totalHabits > 0) && (
        <div className="flex flex-col gap-2.5 sm:gap-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-medium text-ink-muted">Recent activity</h2>
            <Link
              to="/contributions"
              className="flex min-h-[44px] items-center gap-1 text-xs font-medium text-ink-muted transition-colors hover:text-ember sm:min-h-0"
            >
              View full graph <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
            </Link>
          </div>
          <div className="rounded-lg border border-base-border bg-base-surface p-3.5 sm:p-4">
            <ContributionGraph contributions={contributions ?? []} weeks={12} loading={loading} />
          </div>
        </div>
      )}

      {/* Today's habits */}
      <div className="flex flex-col gap-2.5 sm:gap-3">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-sm font-medium text-ink-muted">Today's habits</h2>
          <Button
            size="sm"
            variant="secondary"
            onClick={() => {
              setEditingHabit(null);
              setDialogOpen(true);
            }}
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" /> New habit
          </Button>
        </div>

        {loading ? (
          <div className="flex flex-col gap-2">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-[68px] w-full" />
            ))}
          </div>
        ) : habitsError && totalHabits === 0 ? (
          <ErrorState
            title="Couldn't load your habits"
            description="Check your connection and try again."
            onRetry={() => refetchHabits()}
          />
        ) : totalHabits === 0 ? (
          <EmptyState
            icon={Sparkles}
            title="No habits yet"
            description="Create your first habit and complete it to fill today's square."
            action={
              <Button size="sm" onClick={() => setDialogOpen(true)}>
                <Plus className="h-3.5 w-3.5" aria-hidden="true" /> Create a habit
              </Button>
            }
          />
        ) : (
          <div className="flex flex-col gap-2">
            <AnimatePresence initial={false}>
              {habits!.map((habit) => (
                <HabitCard
                  key={habit.id}
                  habit={habit}
                  completedToday={completedTodaySet.has(habit.id)}
                  pending={pendingId === habit.id}
                  onComplete={handleComplete}
                  onEdit={handleEditHabit}
                  onDelete={handleRequestDelete}
                />
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>

      <HabitFormDialog
        open={dialogOpen}
        onOpenChange={(open) => {
          setDialogOpen(open);
          if (!open) setEditingHabit(null);
        }}
        habit={editingHabit}
        onSubmit={handleCreate}
      />

      <ConfirmDialog
        open={!!habitToDelete}
        onOpenChange={(open) => !open && setHabitToDelete(null)}
        title="Delete this habit?"
        description={
          habitToDelete
            ? `"${habitToDelete.title}" will be removed from your list. Past contributions stay in your history.`
            : ""
        }
        confirmLabel="Delete"
        destructive
        loading={deleteHabit.isPending}
        onConfirm={() => {
          if (!habitToDelete) return;
          deleteHabit.mutate(habitToDelete.id, {
            onSuccess: () => setHabitToDelete(null),
          });
        }}
      />
    </div>
  );
}
