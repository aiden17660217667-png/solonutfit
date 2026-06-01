export type PageKey = "dashboard" | "profile" | "log" | "recommendation" | "library" | "cycle";

export type Sex = "" | "female" | "male";
export type ActivityLevel = "" | "sedentary" | "light" | "moderate" | "active";
export type Pace = "" | "gentle" | "standard" | "fast";
export type FatLossMethod =
  | ""
  | "lifestyle"
  | "balanced"
  | "mediterranean"
  | "antiInflammatory"
  | "fasting168"
  | "carbCycle"
  | "ketogenic"
  | "muscleGain";
export type CycleType = "high" | "medium" | "low";
export type NumericProfileValue = number | "";

export interface UserProfile {
  height: NumericProfileValue;
  weight: NumericProfileValue;
  age: NumericProfileValue;
  sex: Sex;
  goalWeight: NumericProfileValue;
  exerciseDays: NumericProfileValue;
  activityLevel: ActivityLevel;
  pace: Pace;
  fatLossMethod: FatLossMethod;
  allergies: string;
}

export interface PlanState {
  isGenerated: boolean;
}

export interface Nutrition {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  sodium: number;
  water: number;
  fiber: number;
  vitamins: string[];
}

export interface NutritionTargets {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  sodium: number;
  water: number;
  fiber: number;
}

export interface FoodItem extends Nutrition {
  key: string;
  name: string;
  tags: string[];
  unit: string;
  servingGrams?: number;
  servingMl?: number;
}

export interface FoodLogEntry {
  id: string;
  text: string;
  meal: "早餐" | "午餐" | "晚餐" | "加餐";
  createdAt: string;
  nutrition: Nutrition;
  matchedFoods: string[];
  evaluation: string;
  score: number;
}

export interface MealRecommendation {
  title: string;
  timing: string;
  reason: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  sodium: number;
  items: string[];
  tags: string[];
}

export interface CycleDay {
  day: string;
  type: CycleType;
  calories: number;
  carbs: number;
  protein: number;
  fat: number;
  foods: string[];
}

export interface WeeklyPlanDay {
  day: string;
  label: string;
  type: CycleType | "balanced" | "fasting" | "keto" | "mediterranean" | "antiInflammatory" | "lifestyle" | "muscleGain";
  calories: number;
  carbs: number;
  protein: number;
  fat: number;
  focus: string;
  foods: string[];
  note: string;
}
