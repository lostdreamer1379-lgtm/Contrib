import * as React from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/lib/supabaseClient";
import { useAuth } from "@/contexts/AuthContext";
import { contributionsService } from "@/services/contributionsService";
import { todayKey } from "@/lib/dates";
import { toast } from "@/hooks/use-toast";
import { ServiceError } from "@/services/errors";
import type { Contribution } from "@/types/habit";

export function useContributions() {
  const { user } = useAuth();
  const qc = useQueryClient();

  const query = useQuery({
    queryKey: ["contributions", user?.id],
    enabled: !!user,
    queryFn: () => contributionsService.list(user!.id),
  });

  // Realtime: keep the graph and streak in sync across tabs/devices instantly.
  // Depend on the id (a stable primitive), not the `user` object — Supabase
  // hands back a new user object on every token refresh, and depending on
  // the object itself would tear down and rebuild this channel roughly
  // hourly for no reason.
  const userId = user?.id;
  React.useEffect(() => {
    if (!userId) return;
    const channel = supabase
      .channel(`contributions-${userId}`)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "contributions", filter: `user_id=eq.${userId}` },
        () => qc.invalidateQueries({ queryKey: ["contributions", userId] })
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [userId, qc]);

  return query;
}

export function useCompleteHabit() {
  const { user } = useAuth();
  const qc = useQueryClient();

  return useMutation({
    mutationFn: (habitId: string) => contributionsService.completeToday(user!.id, habitId),
    onMutate: async (habitId: string) => {
      await qc.cancelQueries({ queryKey: ["contributions", user?.id] });
      const previous = qc.getQueryData<Contribution[]>(["contributions", user?.id]) ?? [];
      const optimistic: Contribution = {
        id: `optimistic-${habitId}`,
        user_id: user!.id,
        habit_id: habitId,
        completed_date: todayKey(),
        completed_at: new Date().toISOString(),
      };
      qc.setQueryData(["contributions", user?.id], [...previous, optimistic]);
      return { previous };
    },
    onError: (error, _habitId, context) => {
      if (context?.previous) qc.setQueryData(["contributions", user?.id], context.previous);
      toast.error(error instanceof ServiceError ? error.message : "Couldn't save that completion.");
    },
    onSettled: () => qc.invalidateQueries({ queryKey: ["contributions", user?.id] }),
  });
}
