import { supabase } from "@/lib/supabaseClient";
import { wrapError } from "./errors";
import type { Profile } from "@/types/habit";

const AVATAR_BUCKET = "avatars";

export const profileService = {
  async get(userId: string): Promise<Profile | null> {
    const { data, error } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", userId)
      .maybeSingle();
    if (error) throw wrapError(error, "Couldn't load your profile.");
    return data;
  },

  async updateUsername(userId: string, username: string): Promise<void> {
    const trimmed = username.trim();
    if (trimmed.length < 2) throw wrapError(null, "Username must be at least 2 characters.");
    if (trimmed.length > 24) throw wrapError(null, "Username must be 24 characters or fewer.");
    const { error } = await supabase.from("profiles").update({ username: trimmed }).eq("id", userId);
    if (error) throw wrapError(error, "Couldn't update your username.");
  },

  /** Uploads a new avatar to Supabase Storage and saves its public URL on
   * the profile. Requires an `avatars` public bucket (see supabase/schema.sql). */
  async uploadAvatar(userId: string, file: File): Promise<string> {
    if (!file.type.startsWith("image/")) throw wrapError(null, "Please choose an image file.");
    if (file.size > 3 * 1024 * 1024) throw wrapError(null, "Image must be under 3MB.");

    const ext = file.name.split(".").pop() ?? "jpg";
    const path = `${userId}/avatar.${ext}`;

    const { error: uploadError } = await supabase.storage
      .from(AVATAR_BUCKET)
      .upload(path, file, { upsert: true, cacheControl: "3600" });
    if (uploadError) throw wrapError(uploadError, "Couldn't upload your avatar.");

    const { data: publicUrlData } = supabase.storage.from(AVATAR_BUCKET).getPublicUrl(path);
    // cache-bust so the new avatar shows immediately even though the path is stable
    const avatar_url = `${publicUrlData.publicUrl}?t=${Date.now()}`;

    const { error: updateError } = await supabase
      .from("profiles")
      .update({ avatar_url })
      .eq("id", userId);
    if (updateError) throw wrapError(updateError, "Couldn't save your avatar.");

    return avatar_url;
  },
};
