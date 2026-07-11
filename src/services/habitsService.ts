import { supabase } from "@/lib/supabaseClient";
import { wrapError } from "./errors";
import type { Habit } from "@/types/habit";

export const habitsService = {
  async list(userId: string): Promise<Habit[]> {
    const { data, error } = await supabase
      .from("habits")
      .select("*")
      .eq("user_id", userId)
      .eq("archived", false)
      .order("created_at", { ascending: true });
    if (error) throw wrapError(error, "Couldn't load your habits.");
    return data ?? [];
  },

  async create(
    userId: string,
    input: { title: string; category: string; icon: string; color: string }
  ): Promise<Habit> {
    const title = input.title.trim();
    if (!title) throw wrapError(null, "Give your habit a title.");
    if (title.length > 60) throw wrapError(null, "Title is too long (max 60 characters).");

    const { data, error } = await supabase
      .from("habits")
      .insert({ ...input, title, user_id: userId })
      .select()
      .single();
    if (error) throw wrapError(error, "Couldn't create that habit.");
    return data;
  },

  async update(
    id: string,
    input: Partial<{ title: string; category: string; icon: string; color: string }>
  ): Promise<void> {
    const payload = { ...input };
    if (payload.title !== undefined) {
      payload.title = payload.title.trim();
      if (!payload.title) throw wrapError(null, "Give your habit a title.");
      if (payload.title.length > 60) throw wrapError(null, "Title is too long (max 60 characters).");
    }
    const { error } = await supabase.from("habits").update(payload).eq("id", id);
    if (error) throw wrapError(error, "Couldn't save your changes.");
  },

  /** Soft-delete via archive so historical contributions stay intact. */
  async archive(id: string): Promise<void> {
    const { error } = await supabase.from("habits").update({ archived: true }).eq("id", id);
    if (error) throw wrapError(error, "Couldn't delete that habit.");
  },
};
