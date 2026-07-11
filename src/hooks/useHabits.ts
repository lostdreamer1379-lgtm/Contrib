import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/contexts/AuthContext";
import { habitsService } from "@/services/habitsService";
import { toast } from "@/hooks/use-toast";
import { ServiceError } from "@/services/errors";

export function useHabits() {
  const { user } = useAuth();

  return useQuery({
    queryKey: ["habits", user?.id],
    enabled: !!user,
    queryFn: () => habitsService.list(user!.id),
  });
}

export function useCreateHabit() {
  const { user } = useAuth();
  const qc = useQueryClient();

  return useMutation({
    mutationFn: (input: { title: string; category: string; icon: string; color: string }) =>
      habitsService.create(user!.id, input),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["habits", user?.id] });
      toast.success("Habit created");
    },
    onError: (error) => {
      toast.error(error instanceof ServiceError ? error.message : "Couldn't create that habit.");
    },
  });
}

export function useUpdateHabit() {
  const { user } = useAuth();
  const qc = useQueryClient();

  return useMutation({
    mutationFn: (input: { id: string; title?: string; category?: string; icon?: string; color?: string }) => {
      const { id, ...rest } = input;
      return habitsService.update(id, rest);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["habits", user?.id] });
      toast.success("Habit updated");
    },
    onError: (error) => {
      toast.error(error instanceof ServiceError ? error.message : "Couldn't save your changes.");
    },
  });
}

export function useDeleteHabit() {
  const { user } = useAuth();
  const qc = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => habitsService.archive(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["habits", user?.id] });
      qc.invalidateQueries({ queryKey: ["contributions", user?.id] });
      toast.success("Habit deleted");
    },
    onError: (error) => {
      toast.error(error instanceof ServiceError ? error.message : "Couldn't delete that habit.");
    },
  });
}
