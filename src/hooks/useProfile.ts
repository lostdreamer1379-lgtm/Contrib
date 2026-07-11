import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/contexts/AuthContext";
import { profileService } from "@/services/profileService";
import { toast } from "@/hooks/use-toast";
import { ServiceError } from "@/services/errors";

export function useProfile() {
  const { user } = useAuth();

  return useQuery({
    queryKey: ["profile", user?.id],
    enabled: !!user,
    queryFn: () => profileService.get(user!.id),
  });
}

export function useUpdateUsername() {
  const { user } = useAuth();
  const qc = useQueryClient();

  return useMutation({
    mutationFn: (username: string) => profileService.updateUsername(user!.id, username),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["profile", user?.id] });
      toast.success("Username updated");
    },
    onError: (error) => {
      toast.error(error instanceof ServiceError ? error.message : "Couldn't update your username.");
    },
  });
}

export function useUploadAvatar() {
  const { user } = useAuth();
  const qc = useQueryClient();

  return useMutation({
    mutationFn: (file: File) => profileService.uploadAvatar(user!.id, file),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["profile", user?.id] });
      toast.success("Avatar updated");
    },
    onError: (error) => {
      toast.error(error instanceof ServiceError ? error.message : "Couldn't upload your avatar.");
    },
  });
}
