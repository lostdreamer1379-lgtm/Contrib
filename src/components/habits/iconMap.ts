import {
  Dumbbell, BookOpen, Droplet, Brain, Code2, Pencil, Moon, Sun, Music, Salad, Heart, Target,
  type LucideIcon,
} from "lucide-react";

export const ICON_MAP: Record<string, LucideIcon> = {
  Dumbbell, BookOpen, Droplet, Brain, Code2, Pencil, Moon, Sun, Music, Salad, Heart, Target,
};

export function resolveIcon(name: string): LucideIcon {
  return ICON_MAP[name] ?? Target;
}
