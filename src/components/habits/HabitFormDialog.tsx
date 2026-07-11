import * as React from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { resolveIcon } from "./iconMap";
import { HABIT_CATEGORIES, HABIT_COLORS, HABIT_COLOR_NAMES, HABIT_ICONS, type Habit } from "@/types/habit";
import { cn } from "@/lib/utils";

interface HabitFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  habit?: Habit | null;
  onSubmit: (values: { title: string; category: string; icon: string; color: string }) => Promise<void>;
}

const FORM_ID = "habit-form";

export function HabitFormDialog({ open, onOpenChange, habit, onSubmit }: HabitFormDialogProps) {
  const [title, setTitle] = React.useState("");
  const [category, setCategory] = React.useState<string>(HABIT_CATEGORIES[0]);
  const [icon, setIcon] = React.useState<string>(HABIT_ICONS[0]);
  const [color, setColor] = React.useState<string>(HABIT_COLORS[0]);
  const [submitting, setSubmitting] = React.useState(false);

  React.useEffect(() => {
    if (open) {
      setTitle(habit?.title ?? "");
      setCategory(habit?.category ?? HABIT_CATEGORIES[0]);
      setIcon(habit?.icon ?? HABIT_ICONS[0]);
      setColor(habit?.color ?? HABIT_COLORS[0]);
    }
  }, [open, habit]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    setSubmitting(true);
    try {
      await onSubmit({ title: title.trim(), category, icon, color });
      onOpenChange(false);
    } catch {
      // Error is already surfaced via toast by the mutation; keep the
      // dialog open so the user can fix input and retry.
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        footer={
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button type="button" variant="ghost" className="w-full sm:w-auto" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button
              type="submit"
              form={FORM_ID}
              loading={submitting}
              disabled={!title.trim()}
              className="w-full sm:w-auto"
            >
              {habit ? "Save changes" : "Create habit"}
            </Button>
          </div>
        }
      >
        <DialogHeader>
          <DialogTitle>{habit ? "Edit habit" : "New habit"}</DialogTitle>
          <DialogDescription>
            {habit ? "Update the details of this habit." : "Habits are simple — just a title, category, icon, and color."}
          </DialogDescription>
        </DialogHeader>

        <form id={FORM_ID} onSubmit={handleSubmit} className="flex flex-col gap-4 sm:gap-5">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="title">Title</Label>
            <Input
              id="title"
              placeholder="e.g. Read for 20 minutes"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              autoFocus
              maxLength={60}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <Label id="category-label">Category</Label>
            <div className="flex flex-wrap gap-2" role="group" aria-labelledby="category-label">
              {HABIT_CATEGORIES.map((c) => (
                <button
                  type="button"
                  key={c}
                  onClick={() => setCategory(c)}
                  aria-pressed={category === c}
                  className={cn(
                    "min-h-[36px] rounded-sm border px-3 py-1.5 text-xs font-medium transition-colors active:scale-95 sm:min-h-0 sm:px-2.5 sm:py-1",
                    category === c
                      ? "border-ember/50 bg-ember/10 text-ember"
                      : "border-base-border text-ink-muted hover:border-base-borderHover"
                  )}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <Label id="icon-label">Icon</Label>
            <div className="grid grid-cols-5 gap-2 sm:grid-cols-6" role="group" aria-labelledby="icon-label">
              {HABIT_ICONS.map((name) => {
                const Icon = resolveIcon(name);
                const selected = icon === name;
                return (
                  <button
                    type="button"
                    key={name}
                    onClick={() => setIcon(name)}
                    aria-label={name}
                    aria-pressed={selected}
                    className={cn(
                      "flex h-11 items-center justify-center rounded-md border transition-colors active:scale-90 sm:h-9",
                      selected
                        ? "border-ember/50 bg-ember/10 text-ember"
                        : "border-base-border text-ink-muted hover:border-base-borderHover"
                    )}
                  >
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <Label id="color-label">Color</Label>
            <div className="flex flex-wrap gap-1" role="group" aria-labelledby="color-label">
              {HABIT_COLORS.map((c) => (
                <button
                  type="button"
                  key={c}
                  onClick={() => setColor(c)}
                  aria-label={HABIT_COLOR_NAMES[c] ?? c}
                  aria-pressed={color === c}
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full transition-transform active:scale-90 sm:h-9 sm:w-9"
                >
                  <span
                    style={{ backgroundColor: c }}
                    className={cn(
                      "h-7 w-7 rounded-full ring-offset-2 ring-offset-base-surface transition-transform",
                      color === c ? "scale-110 ring-2 ring-ink" : ""
                    )}
                  />
                </button>
              ))}
            </div>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
