import {
  // Fitness
  Dumbbell,
  Bike,
  Footprints,
  Activity,
  Trophy,

  // Health
  Heart,
  Droplet,
  Apple,
  Carrot,
  Utensils,
  Coffee,
  Pill,
  Stethoscope,

  // Productivity
  Briefcase,
  Laptop,
  ClipboardList,
  Calendar,
  Clock,
  CheckCircle2,

  // Learning
  BookOpen,
  GraduationCap,
  Library,
  Languages,
  NotebookPen,

  // Coding
  Code2,
  Terminal,
  Bug,
  Database,
  Server,

  // Mindfulness
  Brain,
  Moon,
  Sun,
  Sparkles,
  Leaf,

  // Creative
  Pencil,
  Palette,
  Camera,
  Music,
  Mic2,

  // Lifestyle
  Home,
  CookingPot,
  Bed,
  ShowerHead,

  // Travel
  Plane,
  Car,
  Compass,

  // General
  Target,
  Star,
  Flame,
  Zap,
  Rocket,

  type LucideIcon,
} from "lucide-react";

export const ICON_MAP: Record<string, LucideIcon> = {
  // Fitness
  Dumbbell,
  Bike,
  Footprints,
  Activity,
  Trophy,

  // Health
  Heart,
  Droplet,
  Apple,
  Carrot,
  Utensils,
  Coffee,
  Pill,
  Stethoscope,

  // Productivity
  Briefcase,
  Laptop,
  ClipboardList,
  Calendar,
  Clock,
  CheckCircle2,

  // Learning
  BookOpen,
  GraduationCap,
  Library,
  Languages,
  NotebookPen,

  // Coding
  Code2,
  Terminal,
  Bug,
  Database,
  Server,

  // Mindfulness
  Brain,
  Moon,
  Sun,
  Sparkles,
  Leaf,

  // Creative
  Pencil,
  Palette,
  Camera,
  Music,
  Mic2,

  // Lifestyle
  Home,
  CookingPot,
  Bed,
  ShowerHead,

  // Travel
  Plane,
  Car,
  Compass,

  // General
  Target,
  Star,
  Flame,
  Zap,
  Rocket,
};

export function resolveIcon(name: string): LucideIcon {
  return ICON_MAP[name] ?? Target;
}
