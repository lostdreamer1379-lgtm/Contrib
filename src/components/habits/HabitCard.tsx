import * as React from "react";
import { motion } from "framer-motion";
import { Check, MoreHorizontal, Loader2 } from "lucide-react";
import { resolveIcon } from "./iconMap";
import type { Habit } from "@/types/habit";
import { cn } from "@/lib/utils";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface HabitCardProps {
  habit: Habit;
  completedToday: boolean;
  pending?: boolean;
  onComplete: (id: string) => void;
  onEdit: (habit: Habit) => void;
  onDelete: (id: string) => void;
}

export const HabitCard = React.memo(function HabitCard({
  habit,
  completedToday,
  pending,
  onComplete,
  onEdit,
  onDelete,
}: HabitCardProps) {
  const Icon = resolveIcon(habit.icon);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ duration: 0.2 }}
      className={cn(
        "group relative flex items-center gap-3 rounded-lg border border-base-border bg-base-surface p-3.5 transition-colors sm:gap-4 sm:p-4",
        "hover:border-base-borderHover hover:bg-base-hover"
      )}
    >
      <div
        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md"
        style={{ backgroundColor: `${habit.color}1A`, color: habit.color }}
        aria-hidden="true"
      >
        <Icon className="h-5 w-5" strokeWidth={2} />
      </div>

      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium leading-snug text-ink" title={habit.title}>
          {habit.title}
        </p>
        <p className="truncate text-xs leading-snug text-ink-faint" title={habit.category}>
          {habit.category}
        </p>
      </div>

      <DropdownMenu>
        {/* Always visible on touch devices (no hover state to reveal it on);
            reveals on hover/focus only at sm+ where a mouse is likely present. */}
        <DropdownMenuTrigger
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-sm text-ink-faint opacity-100 transition-opacity hover:text-ink sm:h-8 sm:w-8 sm:opacity-0 sm:group-hover:opacity-100 sm:focus-visible:opacity-100"
          aria-label={`More options for ${habit.title}`}
        >
          <MoreHorizontal className="h-4 w-4" aria-hidden="true" />
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem onClick={() => onEdit(habit)}>Edit</DropdownMenuItem>
          <DropdownMenuItem onClick={() => onDelete(habit.id)} destructive>
            Delete
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <button
        onClick={() => onComplete(habit.id)}
        disabled={pending || completedToday}
        aria-pressed={completedToday}
        aria-label={completedToday ? `${habit.title} completed today` : `Mark ${habit.title} complete`}
        className={cn(
          "flex h-11 w-11 shrink-0 items-center justify-center rounded-full border transition-all duration-200 active:scale-90 disabled:active:scale-100 sm:h-9 sm:w-9",
          completedToday
            ? "border-grass-3/40 bg-grass-3/15 text-grass-4"
            : "border-base-border text-ink-faint hover:border-ember/50 hover:text-ember"
        )}
      >
        {pending ? (
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
        ) : (
          <motion.span
            initial={false}
            animate={completedToday ? { scale: [0.6, 1.25, 1] } : { scale: 1 }}
            transition={{ duration: 0.35, ease: [0.34, 1.56, 0.64, 1] }}
          >
            <Check className="h-4 w-4" strokeWidth={2.5} aria-hidden="true" />
          </motion.span>
        )}
      </button>
    </motion.div>
  );
});
