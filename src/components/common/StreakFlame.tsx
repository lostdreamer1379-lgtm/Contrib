import { Flame } from "lucide-react";
import { cn } from "@/lib/utils";

export function StreakFlame({ count, size = "md" }: { count: number; size?: "sm" | "md" | "lg" }) {
  const active = count > 0;
  const dims = { sm: "h-4 w-4", md: "h-5 w-5", lg: "h-7 w-7" }[size];

  return (
    <div className="flex items-center gap-1.5" role="img" aria-label={`${count} day streak`}>
      <Flame
        className={cn(dims, active ? "text-ember fill-ember/20" : "text-ink-faint")}
        strokeWidth={2.25}
        aria-hidden="true"
      />
      <span
        className={cn("font-mono tabular font-semibold", size === "lg" ? "text-3xl" : "text-base", active ? "text-ink" : "text-ink-muted")}
        aria-hidden="true"
      >
        {count}
      </span>
    </div>
  );
}
