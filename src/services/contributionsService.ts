import { supabase } from "@/lib/supabaseClient";
import { wrapError } from "./errors";
import { todayKey } from "@/lib/dates";
import type { Contribution } from "@/types/habit";

export const contributionsService = {
  async list(userId: string): Promise<Contribution[]> {
    const { data, error } = await supabase
      .from("contributions")
      .select("*")
      .eq("user_id", userId)
      .order("completed_date", { ascending: true });
    if (error) throw wrapError(error, "Couldn't load your contributions.");
    return data ?? [];
  },

  /** Creates today's contribution for a habit. Returns null (a friendly no-op)
   * if it already exists, thanks to the (habit_id, completed_date) unique
   * constraint enforced in Postgres — this is the source of truth that
   * prevents duplicate completion, not just client-side state. */
  async completeToday(userId: string, habitId: string): Promise<Contribution | null> {
    const completed_date = todayKey();
    const { data, error } = await supabase
      .from("contributions")
      .insert({ user_id: userId, habit_id: habitId, completed_date })
      .select()
      .single();

    if (error) {
      if (error.code === "23505") return null;
      throw wrapError(error, "Couldn't save that completion.");
    }
    return data;
  },
};
