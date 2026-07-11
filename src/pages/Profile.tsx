import * as React from "react";
import { LogOut, Pencil, Check, X, Camera } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useProfile, useUpdateUsername, useUploadAvatar } from "@/hooks/useProfile";
import { useContributions } from "@/hooks/useContributions";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent } from "@/components/ui/card";

export default function Profile() {
  const { user, signOut } = useAuth();
  const { data: profile, isLoading } = useProfile();
  const { data: contributions } = useContributions();
  const updateUsername = useUpdateUsername();
  const uploadAvatar = useUploadAvatar();

  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const [editingName, setEditingName] = React.useState(false);
  const [nameDraft, setNameDraft] = React.useState("");

  React.useEffect(() => {
    if (profile) setNameDraft(profile.username);
  }, [profile]);

  const initials = (profile?.username ?? user?.email ?? "?").slice(0, 2).toUpperCase();
  const joined = profile?.created_at
    ? new Date(profile.created_at).toLocaleDateString(undefined, { month: "long", year: "numeric" })
    : "—";

  const handleSaveName = async () => {
    if (!nameDraft.trim() || nameDraft.trim() === profile?.username) {
      setEditingName(false);
      return;
    }
    await updateUsername.mutateAsync(nameDraft.trim());
    setEditingName(false);
  };

  const handleAvatarPick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) uploadAvatar.mutate(file);
    e.target.value = "";
  };

  if (isLoading) {
    return (
      <div className="flex flex-col gap-5 sm:gap-6">
        <div className="flex flex-col items-center gap-3 pt-2 sm:pt-4">
          <Skeleton className="h-20 w-20 rounded-full" />
          <Skeleton className="h-5 w-32" />
          <Skeleton className="h-4 w-40" />
        </div>
        <Skeleton className="h-[92px] w-full sm:h-[104px]" />
        <Skeleton className="h-11 w-full" />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-5 sm:gap-6">
      <div className="flex flex-col items-center gap-3 pt-2 text-center sm:pt-4">
        <div className="group relative">
          <Avatar className="h-20 w-20 border border-base-border">
            <AvatarImage src={profile?.avatar_url ?? undefined} alt={profile?.username ?? "Profile"} />
            <AvatarFallback className="text-xl">{initials}</AvatarFallback>
          </Avatar>
          {/* Larger invisible tap area than the visible badge, centered on
              the same corner — keeps the visual size unchanged while
              meeting the 44px touch-target minimum. */}
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={uploadAvatar.isPending}
            aria-label="Change avatar"
            className="absolute -bottom-2.5 -right-2.5 flex h-11 w-11 items-center justify-center disabled:opacity-70"
          >
            <span
              className={
                "flex h-7 w-7 items-center justify-center rounded-full border border-base-border bg-base-raised text-ink-muted shadow-card transition-colors " +
                "group-hover:text-ember"
              }
            >
              <Camera className={uploadAvatar.isPending ? "h-3.5 w-3.5 animate-pulse" : "h-3.5 w-3.5"} aria-hidden="true" />
            </span>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleAvatarPick}
          />
        </div>

        {editingName ? (
          <div className="flex items-center gap-1">
            <Input
              value={nameDraft}
              onChange={(e) => setNameDraft(e.target.value)}
              className="h-10 w-40 text-center sm:h-8"
              maxLength={24}
              autoFocus
              aria-label="Username"
              onKeyDown={(e) => {
                if (e.key === "Enter") handleSaveName();
                if (e.key === "Escape") {
                  setNameDraft(profile?.username ?? "");
                  setEditingName(false);
                }
              }}
            />
            <button
              onClick={handleSaveName}
              disabled={updateUsername.isPending}
              className="flex h-11 w-11 items-center justify-center rounded-sm text-grass-4 hover:bg-base-raised disabled:opacity-50 sm:h-8 sm:w-8"
              aria-label="Save username"
            >
              <Check className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              onClick={() => {
                setNameDraft(profile?.username ?? "");
                setEditingName(false);
              }}
              className="flex h-11 w-11 items-center justify-center rounded-sm text-ink-faint hover:bg-base-raised sm:h-8 sm:w-8"
              aria-label="Cancel editing username"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        ) : (
          <button
            onClick={() => setEditingName(true)}
            className="group/name flex min-h-[44px] items-center gap-1.5 rounded-sm px-2 hover:bg-base-raised sm:min-h-0 sm:px-1"
            aria-label={`Edit username, currently ${profile?.username ?? "Anonymous"}`}
          >
            <h1 className="break-words text-lg font-semibold text-ink">{profile?.username ?? "Anonymous"}</h1>
            <Pencil
              className="h-3.5 w-3.5 shrink-0 text-ink-faint opacity-70 transition-opacity group-hover/name:opacity-100"
              aria-hidden="true"
            />
          </button>
        )}
        <p className="break-all text-sm text-ink-muted">{user?.email}</p>
      </div>

      <Card>
        <CardContent className="flex flex-col divide-y divide-base-border p-0">
          <div className="flex items-center justify-between px-4 py-3.5 sm:px-5 sm:py-4">
            <span className="text-sm text-ink-muted">Joined</span>
            <span className="text-sm font-medium text-ink">{joined}</span>
          </div>
          <div className="flex items-center justify-between px-4 py-3.5 sm:px-5 sm:py-4">
            <span className="text-sm text-ink-muted">Total contributions</span>
            <span className="font-mono tabular text-sm font-medium text-ink">
              {contributions?.length ?? 0}
            </span>
          </div>
        </CardContent>
      </Card>

      <Button variant="destructive" className="w-full" onClick={signOut}>
        <LogOut className="h-4 w-4" aria-hidden="true" /> Log out
      </Button>
    </div>
  );
}
