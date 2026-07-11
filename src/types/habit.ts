import type { Tables } from "./database";

export type Profile = Tables<"profiles">;
export type Habit = Tables<"habits">;
export type Contribution = Tables<"contributions">;

export const HABIT_CATEGORIES = [
  "Health",
  "Fitness",
  "Learning",
  "Work",
  "Mindfulness",
  "Creative",
  "Other",
] as const;

export const HABIT_COLORS = [
  "#3FE573",
  "#E8A33D",
  "#4EA1FF",
  "#C084FC",
  "#FF6B81",
  "#5EEAD4",
] as const;

export const HABIT_COLOR_NAMES: Record<string, string> = {
  "#3FE573": "Green",
  "#E8A33D": "Amber",
  "#4EA1FF": "Blue",
  "#C084FC": "Violet",
  "#FF6B81": "Rose",
  "#5EEAD4": "Teal",
};

export const HABIT_ICONS = [
  // Fitness & Sports
  "Dumbbell",
  "Bike",
  "Footprints",
  "Activity",
  "Trophy",

  // Health & Nutrition
  "Heart",
  "Droplet",
  "Apple",
  "Carrot",
  "Utensils",
  "Coffee",
  "Pill",
  "Stethoscope",

  // Productivity & Work
  "Briefcase",
  "Laptop",
  "ClipboardList",
  "Calendar",
  "Clock",
  "CheckCircle2",

  // Learning
  "BookOpen",
  "GraduationCap",
  "Library",
  "Languages",
  "NotebookPen",

  // Coding & Tech
  "Code2",
  "Terminal",
  "Bug",
  "Database",
  "Server",

  // Mindfulness & Wellness
  "Brain",
  "Moon",
  "Sun",
  "Sparkles",
  "Leaf",

  // Creative
  "Pencil",
  "Palette",
  "Camera",
  "Music",
  "Mic2",

  // Home & Lifestyle
  "Home",
  "CookingPot",
  "Bed",
  "ShowerHead",

  // Travel
  "Plane",
  "Car",
  "Compass",

  // General
  "Target",
  "Star",
  "Flame",
  "Zap",
  "Rocket",
] as const;