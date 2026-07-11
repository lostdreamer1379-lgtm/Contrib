import type { LucideIcon } from "lucide-react";

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
}: {
  icon: LucideIcon;
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-lg border border-dashed border-base-border py-16 text-center">
      <Icon className="h-8 w-8 text-ink-faint" strokeWidth={1.5} aria-hidden="true" />
      <div className="flex flex-col gap-1">
        <p className="text-sm font-medium text-ink">{title}</p>
        <p className="max-w-xs text-sm text-ink-muted">{description}</p>
      </div>
      {action}
    </div>
  );
}
