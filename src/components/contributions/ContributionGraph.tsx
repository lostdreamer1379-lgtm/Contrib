import * as React from "react";
import { motion } from "framer-motion";
import * as Tooltip from "@radix-ui/react-tooltip";
import { buildGraphColumns, formatFriendly, todayKey } from "@/lib/dates";
import { cn } from "@/lib/utils";
import type { Contribution } from "@/types/habit";

const MONTH_LABELS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function levelFor(count: number): 0 | 1 | 2 | 3 | 4 {
  if (count <= 0) return 0;
  if (count === 1) return 1;
  if (count === 2) return 2;
  if (count <= 4) return 3;
  return 4;
}

const LEVEL_CLASS: Record<number, string> = {
  0: "bg-grass-0 border border-base-border",
  1: "bg-grass-1",
  2: "bg-grass-2",
  3: "bg-grass-3",
  4: "bg-grass-4",
};

interface ContributionGraphProps {
  contributions: Contribution[];
  weeks?: number;
  endAnchor?: Date;
  onSelectDay?: (dateKey: string) => void;
  loading?: boolean;
}

export const ContributionGraph = React.memo(function ContributionGraph({
  contributions,
  weeks = 26,
  endAnchor,
  onSelectDay,
  loading,
}: ContributionGraphProps) {
  const columns = React.useMemo(() => buildGraphColumns(weeks, endAnchor), [weeks, endAnchor]);
  const today = todayKey();

  // The fade-to-transparent scroll hint should only ever appear when the
  // graph genuinely doesn't fit — otherwise it just makes the fully-visible
  // grid look clipped/squeezed at both edges for no reason.
  const scrollRef = React.useRef<HTMLDivElement>(null);
  const [canScroll, setCanScroll] = React.useState(false);

  React.useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const check = () => setCanScroll(el.scrollWidth > el.clientWidth + 1);
    check();
    const observer = new ResizeObserver(check);
    observer.observe(el);
    return () => observer.disconnect();
  }, [columns]);

  const countByDay = React.useMemo(() => {
    const map = new Map<string, number>();
    for (const c of contributions) {
      map.set(c.completed_date, (map.get(c.completed_date) ?? 0) + 1);
    }
    return map;
  }, [contributions]);

  const totalInView = React.useMemo(
    () => columns.flat().reduce((sum, key) => sum + (countByDay.get(key) ?? 0), 0),
    [columns, countByDay]
  );

  // month label per column: show label when the month changes
  const monthLabels = React.useMemo(() => {
    let lastMonth = -1;
    return columns.map((col) => {
      const [, m] = col[0].split("-").map(Number);
      const idx = m - 1;
      if (idx !== lastMonth) {
        lastMonth = idx;
        return MONTH_LABELS[idx];
      }
      return "";
    });
  }, [columns]);

  if (loading) {
    return (
      <div className="flex gap-1 overflow-x-auto pb-2 sm:gap-[3px]" aria-hidden="true">
        {Array.from({ length: weeks }).map((_, i) => (
          <div key={i} className="flex flex-col gap-1 sm:gap-[3px]">
            {Array.from({ length: 7 }).map((_, j) => (
              <div key={j} className="h-3.5 w-3.5 animate-pulse rounded-[3px] bg-base-raised sm:h-3 sm:w-3" />
            ))}
          </div>
        ))}
      </div>
    );
  }

  return (
    <Tooltip.Provider delayDuration={150}>
      <div
        ref={scrollRef}
        className={cn(
          "relative w-full overflow-x-auto",
          canScroll &&
            "[-webkit-mask-image:linear-gradient(to_right,transparent,black_12px,black_calc(100%-12px),transparent)] [mask-image:linear-gradient(to_right,transparent,black_12px,black_calc(100%-12px),transparent)]"
        )}
        role="group"
        aria-label={`Contribution graph, ${totalInView} contributions between ${formatFriendly(columns[0][0])} and ${formatFriendly(
          columns[columns.length - 1][6]
        )}`}
      >
        <div className="inline-flex flex-col gap-1 pb-1">
          <div className="flex gap-1 pl-2.5 text-[11px] text-ink-faint sm:gap-[3px] sm:pl-6 sm:text-[10px]" aria-hidden="true">
            {monthLabels.map((label, i) => (
              <div key={i} className="w-3.5 shrink-0 sm:w-3">
                {label}
              </div>
            ))}
          </div>
          <div className="flex gap-1 sm:gap-[3px]">
            <div
              className="flex flex-col justify-between gap-1 pr-1 text-[11px] text-ink-faint sm:gap-[3px] sm:text-[10px]"
              aria-hidden="true"
            >
              <span className="sm:hidden">S</span>
              <span className="hidden sm:inline">Sun</span>
              <span />
              <span className="sm:hidden">T</span>
              <span className="hidden sm:inline">Tue</span>
              <span />
              <span className="sm:hidden">T</span>
              <span className="hidden sm:inline">Thu</span>
              <span />
              <span className="sm:hidden">S</span>
              <span className="hidden sm:inline">Sat</span>
            </div>
            {columns.map((col, ci) => (
              <div key={ci} className="flex flex-col gap-1 sm:gap-[3px]">
                {col.map((dateKey) => {
                  const count = countByDay.get(dateKey) ?? 0;
                  const level = levelFor(count);
                  const isToday = dateKey === today;
                  const isFuture = dateKey > today;

                  return (
                    <Tooltip.Root key={dateKey}>
                      <Tooltip.Trigger asChild>
                        <motion.button
                          type="button"
                          disabled={isFuture}
                          onClick={() => onSelectDay?.(dateKey)}
                          initial={false}
                          whileHover={!isFuture ? { scale: 1.25 } : undefined}
                          whileTap={!isFuture && onSelectDay ? { scale: 0.9 } : undefined}
                          animate={
                            count > 0
                              ? { scale: [0.6, 1.15, 1], opacity: 1 }
                              : { scale: 1, opacity: isFuture ? 0.35 : 1 }
                          }
                          transition={{ duration: 0.35, ease: [0.34, 1.56, 0.64, 1], delay: ci * 0.004 }}
                          className={cn(
                            "h-3.5 w-3.5 rounded-[3px] outline-none focus-visible:ring-2 focus-visible:ring-ember focus-visible:ring-offset-1 focus-visible:ring-offset-base-surface sm:h-3 sm:w-3",
                            LEVEL_CLASS[level],
                            isToday && level === 0 && "animate-pulse-ring",
                            isFuture ? "cursor-default" : onSelectDay && "cursor-pointer"
                          )}
                          aria-label={`${count} ${count === 1 ? "contribution" : "contributions"} on ${formatFriendly(dateKey)}`}
                        />
                      </Tooltip.Trigger>
                      <Tooltip.Portal>
                        <Tooltip.Content
                          side="top"
                          sideOffset={6}
                          collisionPadding={8}
                          className="z-50 rounded-md border border-base-border bg-base-raised px-2.5 py-1.5 text-xs text-ink shadow-card"
                        >
                          <span className="font-mono tabular font-medium">{count}</span>{" "}
                          {count === 1 ? "contribution" : "contributions"} · {formatFriendly(dateKey)}
                          <Tooltip.Arrow className="fill-base-raised" />
                        </Tooltip.Content>
                      </Tooltip.Portal>
                    </Tooltip.Root>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </div>
    </Tooltip.Provider>
  );
});
