import * as React from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { resolveIcon } from "@/components/habits/iconMap";
import { EmptyState } from "@/components/common/EmptyState";
import { formatFriendly } from "@/lib/dates";
import { CalendarX, HelpCircle } from "lucide-react";
import type { Contribution, Habit } from "@/types/habit";

interface DayDetailDialogProps {
  dateKey: string | null;
  onOpenChange: (open: boolean) => void;
  contributions: Contribution[];
  habits: Habit[];
}

export function DayDetailDialog({ dateKey, onOpenChange, contributions, habits }: DayDetailDialogProps) {
  const habitsById = React.useMemo(() => new Map(habits.map((h) => [h.id, h])), [habits]);
  const dayContributions = React.useMemo(
    () => (dateKey ? contributions.filter((c) => c.completed_date === dateKey) : []),
    [contributions, dateKey]
  );

  return (
    <Dialog open={!!dateKey} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{dateKey ? formatFriendly(dateKey) : ""}</DialogTitle>
          <DialogDescription>
            {dayContributions.length} {dayContributions.length === 1 ? "contribution" : "contributions"}
          </DialogDescription>
        </DialogHeader>

        {dayContributions.length === 0 ? (
          <EmptyState
            icon={CalendarX}
            title="No contributions"
            description="Nothing was completed on this day."
          />
        ) : (
          <ul className="flex flex-col gap-2">
            {dayContributions.map((c) => {
              const habit = habitsById.get(c.habit_id);
              const Icon = habit ? resolveIcon(habit.icon) : HelpCircle;
              const time = new Date(c.completed_at).toLocaleTimeString(undefined, {
                hour: "numeric",
                minute: "2-digit",
              });

              return (
                <li
                  key={c.id}
                  className="flex items-center gap-3 rounded-md border border-base-border bg-base-raised px-3 py-2.5"
                >
                  <div
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md"
                    style={
                      habit
                        ? { backgroundColor: `${habit.color}1A`, color: habit.color }
                        : { backgroundColor: "rgba(255,255,255,0.06)" }
                    }
                    aria-hidden="true"
                  >
                    <Icon className="h-4 w-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className={habit ? "truncate text-sm font-medium text-ink" : "truncate text-sm italic text-ink-faint"}>
                      {habit ? habit.title : "Deleted habit"}
                    </p>
                    <p className="truncate text-xs text-ink-faint">{habit?.category ?? "No longer available"}</p>
                  </div>
                  <span className="font-mono text-xs text-ink-faint">{time}</span>
                </li>
              );
            })}
          </ul>
        )}
      </DialogContent>
    </Dialog>
  );
}
