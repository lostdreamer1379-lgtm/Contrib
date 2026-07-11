import { NavLink } from "react-router-dom";
import { LayoutGrid, Grid3x3, BarChart3, User, Flame } from "lucide-react";
import { cn } from "@/lib/utils";

const links = [
  { to: "/", label: "Home", icon: LayoutGrid, end: true },
  { to: "/contributions", label: "Contributions", icon: Grid3x3 },
  { to: "/statistics", label: "Statistics", icon: BarChart3 },
  { to: "/profile", label: "Profile", icon: User },
];

export function Sidebar() {
  return (
    <aside className="hidden w-60 shrink-0 flex-col border-r border-base-border bg-black px-4 py-6 md:flex">
      <div className="mb-8 flex items-center gap-2 px-2">
        <Flame className="h-5 w-5 text-ember" strokeWidth={2.25} aria-hidden="true" />
        <span className="text-base font-semibold tracking-tight text-ink">Contrib</span>
      </div>

      <nav className="flex flex-col gap-1" aria-label="Primary">
        {links.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              cn(
                "group flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                isActive
                  ? "bg-base-raised text-ink"
                  : "text-ink-muted hover:bg-base-surface hover:text-ink"
              )
            }
          >
            {({ isActive }) => (
              <>
                <Icon
                  className={cn("h-4 w-4", isActive ? "text-ember" : "text-ink-faint group-hover:text-ink-muted")}
                  strokeWidth={2}
                  aria-hidden="true"
                />
                {label}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      <div className="mt-auto rounded-md border border-base-border bg-base-surface px-3 py-3">
        <p className="text-xs text-ink-muted">
          More on the way: XP, levels, achievements &amp; an AI coach.
        </p>
      </div>
    </aside>
  );
}
