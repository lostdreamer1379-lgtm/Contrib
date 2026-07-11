import { useAuth } from "@/contexts/AuthContext";
import { useProfile } from "@/hooks/useProfile";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Link } from "react-router-dom";

export function TopBar() {
  const { user } = useAuth();
  const { data: profile } = useProfile();
  const initials = (profile?.username ?? user?.email ?? "?").slice(0, 2).toUpperCase();

  return (
    <header
      className="flex min-h-14 items-center justify-between border-b border-base-border px-4 md:px-8"
      style={{ paddingTop: "env(safe-area-inset-top)" }}
    >
      <div className="text-sm font-medium text-ink-muted md:hidden">Contrib</div>
      <div className="hidden md:block" />
      <Link to="/profile" aria-label="Go to profile" className="rounded-full">
        <Avatar className="h-8 w-8 border border-base-border">
          <AvatarImage src={profile?.avatar_url ?? undefined} alt={profile?.username ?? "Profile"} />
          <AvatarFallback>{initials}</AvatarFallback>
        </Avatar>
      </Link>
    </header>
  );
}
