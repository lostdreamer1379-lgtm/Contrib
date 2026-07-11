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
  "Dumbbell",
  "BookOpen",
  "Droplet",
  "Brain",
  "Code2",
  "Pencil",
  "Moon",
  "Sun",
  "Music",
  "Salad",
  "Heart",
  "Target",
  // Fitness
  "Bike",
  "Footprints",
  "Activity",
  "Medal",
  "Trophy",

  // Health
  "Apple",
  "Carrot",
  "Utensils",
  "Soup",
  "CupSoda",
  "Coffee",
  "Milk",
  "Pill",
  "Stethoscope",

  // Productivity
  "Briefcase",
  "Laptop",
  "Monitor",
  "ClipboardList",
  "Calendar",
  "Clock",
  "AlarmClock",
  "CheckCircle2",
  "ListTodo",

  // Learning
  "GraduationCap",
  "Library",
  "Languages",
  "NotebookPen",
  "FileText",

  // Coding
  "Terminal",
  "Bug",
  "Database",
  "Server",
  "Globe",
  "Cpu",

  // Mindfulness
  "Sparkles",
  "Smile",
  "Leaf",
  "Flower2",
  "Wind",

  // Finance
  "Wallet",
  "Coins",
  "PiggyBank",
  "BadgeDollarSign",

  // Hobbies
  "Camera",
  "Gamepad2",
  "Palette",
  "Mic2",
  "Film",
  "Headphones",

  // Home
  "Home",
  "CookingPot",
  "Bed",
  "ShowerHead",
  "WashingMachine",

  // Travel
  "Plane",
  "Train",
  "Car",
  "MapPinned",
  "Compass",

  // Pets & Nature
  "Dog",
  "Cat",
  "Trees",
  "Flower",
  "Sprout",

  // Misc
  "Gift",
  "Bell",
  "Shield",
  "Lock",
  "Rocket",
  "Flag",
  "Star",
  "Flame",
  "Infinity",
  "Zap",
  "Lightbulb",
  "Gem",
  "Crown",
  "Timer",
  "Check",
  "Circle",
  "Hexagon",
] as const;