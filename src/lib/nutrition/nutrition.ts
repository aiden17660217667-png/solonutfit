import { mockFoods } from "@/data/mock/mockFoods";
import type {
  ActivityLevel,
  CycleDay,
  CycleType,
  FatLossMethod,
  FoodItem,
  FoodLogEntry,
  MealRecommendation,
  Nutrition,
  NutritionTargets,
  Pace,
  UserProfile,
  WeeklyPlanDay
} from "@/types/nutrition";

const emptyNutrition: Nutrition = {
  calories: 0,
  protein: 0,
  carbs: 0,
  fat: 0,
  sodium: 0,
  water: 0,
  fiber: 0,
  vitamins: []
};

const activityMultiplier: Record<ActivityLevel, number> = {
  "": 0,
  sedentary: 1.2,
  light: 1.375,
  moderate: 1.55,
  active: 1.725
};

const paceDeficit: Record<Pace, number> = {
  "": 0,
  gentle: 0.12,
  standard: 0.18,
  fast: 0.24
};

const chineseNumbers: Record<string, number> = {
  一: 1,
  二: 2,
  两: 2,
  俩: 2,
  三: 3,
  四: 4,
  五: 5,
  六: 6,
  七: 7,
  八: 8,
  九: 9,
  十: 10
};

interface ParsedQuantity {
  multiplier: number;
  label?: string;
}

export const defaultProfile: UserProfile = {
  height: "",
  weight: "",
  age: "",
  sex: "",
  goalWeight: "",
  exerciseDays: "",
  activityLevel: "",
  pace: "",
  fatLossMethod: "",
  allergies: ""
};

export const zeroTargets: NutritionTargets = {
  calories: 0,
  protein: 0,
  carbs: 0,
  fat: 0,
  sodium: 0,
  water: 0,
  fiber: 0
};

export function calculateTargets(profile: UserProfile): NutritionTargets {
  if (!isProfileComplete(profile)) return zeroTargets;

  const height = profile.height;
  const weight = profile.weight;
  const age = profile.age;
  const exerciseDays = profile.exerciseDays;
  const bmr =
    profile.sex === "male"
      ? 10 * weight + 6.25 * height - 5 * age + 5
      : 10 * weight + 6.25 * height - 5 * age - 161;
  const tdee = bmr * activityMultiplier[profile.activityLevel];
  const calorieTarget = calculateCaloriesForDietMethod(profile.fatLossMethod, tdee, profile.pace);
  const protein = Math.round(weight * getProteinMultiplier(profile.fatLossMethod, exerciseDays));
  const fat = Math.round((calorieTarget * 0.27) / 9);
  const carbs = Math.max(70, Math.round((calorieTarget - protein * 4 - fat * 9) / 4));
  const methodTargets = adjustTargetsForMethod(profile.fatLossMethod, {
    calories: calorieTarget,
    protein,
    carbs,
    fat,
    sodium: 2000,
    water: Math.round(weight * 35),
    fiber: 25
  });

  return methodTargets;
}

export function isProfileComplete(profile: UserProfile): profile is UserProfile & {
  height: number;
  weight: number;
  age: number;
  exerciseDays: number;
} {
  const goalFieldsReady = requiresGoalFields(profile.fatLossMethod)
    ? isPositiveNumber(profile.goalWeight) && profile.pace !== ""
    : true;

  return (
    isPositiveNumber(profile.height) &&
    isPositiveNumber(profile.weight) &&
    isPositiveNumber(profile.age) &&
    typeof profile.exerciseDays === "number" &&
    Number.isFinite(profile.exerciseDays) &&
    profile.exerciseDays >= 0 &&
    profile.sex !== "" &&
    profile.activityLevel !== "" &&
    profile.fatLossMethod !== "" &&
    goalFieldsReady
  );
}

function isPositiveNumber(value: number | ""): value is number {
  return typeof value === "number" && Number.isFinite(value) && value > 0;
}

export function requiresGoalFields(method: FatLossMethod): boolean {
  return method !== "" && method !== "balanced" && method !== "muscleGain";
}

function calculateCaloriesForDietMethod(method: FatLossMethod, tdee: number, pace: Pace): number {
  if (method === "muscleGain") return Math.round(tdee * 1.1);
  if (method === "balanced") return Math.round(tdee);
  if (method === "mediterranean" || method === "antiInflammatory") return Math.round(tdee * 0.92);

  return Math.max(1200, Math.round(tdee * (1 - paceDeficit[pace])));
}

function getProteinMultiplier(method: FatLossMethod, exerciseDays: number): number {
  if (method === "muscleGain") return exerciseDays >= 3 ? 2 : 1.8;
  return exerciseDays >= 3 ? 1.9 : 1.7;
}

function adjustTargetsForMethod(method: FatLossMethod, base: NutritionTargets): NutritionTargets {
  if (method === "muscleGain") {
    const fat = Math.round((base.calories * 0.25) / 9);
    const carbs = Math.max(160, Math.round((base.calories - base.protein * 4 - fat * 9) / 4));
    return { ...base, carbs, fat, fiber: 30 };
  }

  if (method === "ketogenic") {
    const carbs = Math.min(50, Math.max(30, Math.round((base.calories * 0.08) / 4)));
    const protein = Math.max(base.protein, Math.round((base.calories * 0.28) / 4));
    const fat = Math.max(45, Math.round((base.calories - carbs * 4 - protein * 4) / 9));
    return { ...base, carbs, protein, fat, fiber: 25 };
  }

  if (method === "carbCycle") {
    return {
      ...base,
      protein: Math.max(base.protein, Math.round((base.calories * 0.3) / 4)),
      fat: Math.round((base.calories * 0.25) / 9),
      carbs: Math.max(90, Math.round((base.calories * 0.35) / 4))
    };
  }

  if (method === "mediterranean" || method === "antiInflammatory") {
    return {
      ...base,
      fiber: 30,
      fat: Math.round((base.calories * 0.3) / 9),
      carbs: Math.max(100, Math.round((base.calories - base.protein * 4 - Math.round((base.calories * 0.3) / 9) * 9) / 4))
    };
  }

  return base;
}

export function addNutrition(a: Nutrition, b: Nutrition): Nutrition {
  return {
    calories: Math.round(a.calories + b.calories),
    protein: roundOne(a.protein + b.protein),
    carbs: roundOne(a.carbs + b.carbs),
    fat: roundOne(a.fat + b.fat),
    sodium: Math.round(a.sodium + b.sodium),
    water: Math.round(a.water + b.water),
    fiber: roundOne(a.fiber + b.fiber),
    vitamins: Array.from(new Set([...a.vitamins, ...b.vitamins]))
  };
}

export function sumLogs(logs: FoodLogEntry[]): Nutrition {
  return logs.reduce((total, entry) => addNutrition(total, entry.nutrition), emptyNutrition);
}

export function analyzeFoodText(text: string, targets: NutritionTargets): FoodLogEntry {
  const matchedFoods = findMatchedFoods(text);
  const nutrition = matchedFoods.reduce((total, food) => {
    const multiplier = inferMultiplier(text, food);
    return addNutrition(total, multiplyNutrition(food, multiplier));
  }, emptyNutrition);

  const fallback = matchedFoods.length
    ? nutrition
    : {
        ...emptyNutrition,
        calories: 420,
        protein: 18,
        carbs: 46,
        fat: 16,
        sodium: 720,
        water: 180,
        fiber: 4,
        vitamins: ["B族", "钾"]
      };

  const score = scoreMeal(fallback, targets);
  const estimationNotes = buildEstimationNotes(text, matchedFoods);
  return {
    id: crypto.randomUUID(),
    text,
    meal: inferMeal(text),
    createdAt: new Date().toISOString(),
    nutrition: fallback,
    matchedFoods: matchedFoods.length ? matchedFoods.map((food) => buildMatchedFoodLabel(text, food)) : ["AI 估算混合餐"],
    evaluation: `${buildEvaluation(fallback, targets)}${estimationNotes ? ` ${estimationNotes}` : ""}`,
    score
  };
}

function findMatchedFoods(text: string): FoodItem[] {
  const normalizedText = text.toLowerCase();
  return [...mockFoods]
    .sort((a, b) => b.name.length - a.name.length)
    .reduce<FoodItem[]>((selected, food) => {
      if (!normalizedText.includes(food.name.toLowerCase())) return selected;
      const overlapsExisting = selected.some(
        (selectedFood) => selectedFood.name.includes(food.name) || food.name.includes(selectedFood.name)
      );
      return overlapsExisting ? selected : [...selected, food];
    }, []);
}

export function buildRecommendation(
  totals: Nutrition,
  targets: NutritionTargets,
  profile: UserProfile,
  logCount = 0
): MealRecommendation {
  if (targets.calories <= 0) {
    return {
      title: "等待生成计划",
      timing: "下一餐推荐",
      reason: "先在资料页填写基础数据并点击生成计划，系统会根据目标和今日记录推荐下一餐。",
      calories: 0,
      protein: 0,
      carbs: 0,
      fat: 0,
      sodium: 0,
      items: ["请先生成每日目标", "完成饮食记录后同步推荐"],
      tags: ["待生成"]
    };
  }

  const lowCarbPreference = profile.fatLossMethod === "ketogenic" || profile.fatLossMethod === "carbCycle";

  if (logCount === 0) {
    const breakfastCalories = Math.round(Math.min(620, Math.max(360, targets.calories * 0.24)));
    const protein = Math.round(Math.min(42, Math.max(24, targets.protein * 0.24)));
    const carbs = lowCarbPreference ? Math.round(Math.min(32, Math.max(18, targets.carbs * 0.18))) : Math.round(Math.min(58, Math.max(32, targets.carbs * 0.25)));
    const fat = Math.round(Math.max(10, (breakfastCalories - protein * 4 - carbs * 4) / 9));

    return {
      title: lowCarbPreference ? "控碳高蛋白早餐" : "均衡启动早餐",
      timing: "早餐推荐",
      reason: "今天还没有饮食记录，先从一餐有蛋白、有主食、有水分的早餐开始，帮助稳定上午饱腹感和训练状态。",
      calories: breakfastCalories,
      protein,
      carbs,
      fat,
      sodium: 420,
      items: lowCarbPreference
        ? ["鸡蛋 2 个", "无糖豆浆 1 杯", "绿叶菜或番茄 1 份", "原味坚果少量", "白水或无糖茶"]
        : ["鸡蛋 1 个", "无糖豆浆 1 杯", "燕麦或全麦主食 1 份", "水果半份", "白水或无糖茶"],
      tags: ["早餐", "高蛋白", lowCarbPreference ? "控碳" : "均衡"]
    };
  }

  const calorieGap = Math.max(250, targets.calories - totals.calories);
  const proteinGap = targets.protein - totals.protein;
  const carbRatio = targets.carbs ? totals.carbs / targets.carbs : 0;
  const proteinRatio = targets.protein ? totals.protein / targets.protein : 0;
  const sodiumRatio = targets.sodium ? totals.sodium / targets.sodium : 0;

  let items = ["鸡胸肉或瘦牛肉 1 份", "半碗米饭", "绿叶菜 1 份", "豆腐或菌菇 1 份", "白水或无糖茶"];
  let reason = "当前摄入接近均衡，下一餐以高蛋白、足量蔬菜和适量主食为主。";
  let title = "高蛋白稳态餐";
  let carbs = lowCarbPreference ? 28 : 38;
  let protein = 42;
  let fat = 14;

  if (carbRatio > proteinRatio + 0.18) {
    title = "控碳补蛋白餐";
    reason = "已摄入碳水占比偏高，蛋白质进度相对落后，下一餐减少主食并补足优质蛋白。";
    items = ["鸡胸肉 / 牛肉 / 鸡蛋 1-2 份", "半碗米饭或玉米半根", "绿叶菜 1 份", "豆腐或菌菇 1 份", "白水或无糖茶"];
    carbs = 30;
    protein = Math.max(44, Math.min(58, proteinGap + 16));
    fat = 13;
  }

  if (proteinGap > 45) {
    title = "强补蛋白餐";
    reason = "今日蛋白质缺口较大，建议优先选择瘦肉、蛋、豆制品组合。";
    items = ["瘦牛肉 1 份", "鸡蛋 1 个", "绿叶菜 1 份", "菌菇豆腐汤", "半碗杂粮饭"];
    protein = 55;
    carbs = lowCarbPreference ? 24 : 36;
    fat = 17;
  }

  if (sodiumRatio > 0.72) {
    reason += " 钠摄入已经偏高，这餐避免重口调味和汤底。";
    items = items.map((item) => (item.includes("汤") ? "清炒菌菇或凉拌豆腐" : item));
  }

  const calories = Math.min(Math.round(protein * 4 + carbs * 4 + fat * 9), Math.max(360, calorieGap));

  return {
    title,
    timing: totals.calories < targets.calories * 0.45 ? "午餐推荐" : "晚餐推荐",
    reason,
    calories,
    protein,
    carbs,
    fat,
    sodium: sodiumRatio > 0.72 ? 360 : 520,
    items,
    tags: ["高蛋白", lowCarbPreference ? "控碳" : "均衡", sodiumRatio > 0.72 ? "低钠" : "清淡"]
  };
}

export function generateCyclePlan(profile: UserProfile, targets: NutritionTargets): CycleDay[] {
  const days = ["周一", "周二", "周三", "周四", "周五", "周六", "周日"];
  const workoutSlots = pickWorkoutSlots(isProfileComplete(profile) ? profile.exerciseDays : 0);
  const mediumSlots = pickMediumSlots(workoutSlots);

  return days.map((day, index) => {
    const type: CycleType = workoutSlots.includes(index) ? "high" : mediumSlots.includes(index) ? "medium" : "low";
    const ratio = type === "high" ? 1.08 : type === "medium" ? 0.98 : 0.88;
    const carbBoost = type === "high" ? 1.28 : type === "medium" ? 1 : 0.72;
    const fatRatio = type === "high" ? 0.82 : type === "medium" ? 1 : 1.18;

    return {
      day,
      type,
      calories: Math.round(targets.calories * ratio),
      carbs: Math.round(targets.carbs * carbBoost),
      protein: Math.round(targets.protein),
      fat: Math.round(targets.fat * fatRatio),
      foods: foodsForCycle(type)
    };
  });
}

export function generateWeeklyDietPlan(profile: UserProfile, targets: NutritionTargets): WeeklyPlanDay[] {
  if (targets.calories <= 0 || !isProfileComplete(profile)) {
    return buildEmptyWeeklyPlan();
  }

  if (profile.fatLossMethod === "carbCycle") {
    return generateCyclePlan(profile, targets).map((day) => ({
      ...day,
      label: day.type === "high" ? "高碳日" : day.type === "medium" ? "中碳日" : "低碳日",
      focus:
        day.type === "high"
          ? "安排在主要训练日，碳水前后分配给训练表现和恢复。"
          : day.type === "medium"
            ? "维持活动表现，主食适中，蛋白稳定。"
            : "放在休息或轻活动日，保蛋白、控主食、提高蔬菜量。",
      note: "碳循环重点是围绕训练日调整碳水，而不是无计划地忽高忽低。"
    }));
  }

  return buildMethodPlan(profile.fatLossMethod, targets);
}

export function getFatLossMethodLabel(method: FatLossMethod): string {
  const labels: Record<FatLossMethod, string> = {
    "": "未选择",
    lifestyle: "生活化减脂",
    balanced: "平衡膳食模式",
    mediterranean: "地中海饮食",
    antiInflammatory: "抗炎饮食",
    fasting168: "16+8 轻断食",
    carbCycle: "碳循环饮食",
    ketogenic: "生酮饮食",
    muscleGain: "增肌饮食"
  };
  return labels[method];
}

export function getFatLossMethodNote(method: FatLossMethod): string {
  const notes: Record<FatLossMethod, string> = {
    "": "请先在资料页选择饮食方式并生成计划。",
    lifestyle: "把控热量、高蛋白、蔬菜和可持续执行放在第一位，适合大多数新手长期坚持。",
    balanced: "以接近维持热量为基础，兼顾全谷物、优质蛋白、蔬果和适量脂肪，不追求极端热量缺口。",
    mediterranean: "强调蔬果、全谷物、豆类、鱼类、坚果和橄榄油，适合追求心血管友好和长期可持续的人群。",
    antiInflammatory: "提高深色蔬果、鱼类、豆类、坚果和高纤维食物比例，减少高糖、油炸和高度加工食品。",
    fasting168: "把进食窗口集中到 8 小时内，仍需满足蛋白质、蔬菜、水分和总热量目标。",
    carbCycle: "根据训练日安排高碳、中碳、低碳日，适合有规律运动并愿意记录碳水的人群。",
    ketogenic: "极低碳方式需要更严格执行；糖尿病、肾病、孕期、服药人群应先咨询医生或注册营养师。",
    muscleGain: "在维持热量上小幅盈余，并提高蛋白质和训练日前后碳水，适合规律抗阻训练阶段。"
  };
  return notes[method];
}

export function nutritionPercent(value: number, target: number): number {
  if (!target) return 0;
  return Math.min(100, Math.round((value / target) * 100));
}

export function roundOne(value: number): number {
  return Math.round(value * 10) / 10;
}

function multiplyNutrition(food: Nutrition, count: number): Nutrition {
  return {
    calories: Math.round(food.calories * count),
    protein: roundOne(food.protein * count),
    carbs: roundOne(food.carbs * count),
    fat: roundOne(food.fat * count),
    sodium: Math.round(food.sodium * count),
    water: Math.round(food.water * count),
    fiber: roundOne(food.fiber * count),
    vitamins: food.vitamins
  };
}

function inferMultiplier(text: string, food: FoodItem): number {
  return parseQuantityForFood(text, food).multiplier;
}

function parseQuantityForFood(text: string, food: FoodItem): ParsedQuantity {
  const start = text.toLowerCase().indexOf(food.name.toLowerCase());
  const before = getFoodPrefix(text, start);
  const after = getFoodSuffix(text, start, food.name.length);
  const explicitAmount = parseExplicitAmount(before) ?? parseExplicitAmount(after);

  if (explicitAmount?.kind === "weight") {
    return {
      multiplier: clampMultiplier(explicitAmount.value / getServingGrams(food)),
      label: `${formatAmount(explicitAmount.value)}g`
    };
  }

  if (explicitAmount?.kind === "volume") {
    return {
      multiplier: clampMultiplier(explicitAmount.value / getServingMl(food)),
      label: `${formatAmount(explicitAmount.value)}ml`
    };
  }

  const count = parseCountAmount(before) ?? parseCountAmount(after);
  if (count) {
    return {
      multiplier: clampMultiplier(count),
      label: `${formatAmount(count)}${getCountUnit(food)}`
    };
  }

  return { multiplier: 1 };
}

function getFoodPrefix(text: string, foodStart: number): string {
  if (foodStart <= 0) return "";
  const prefix = text.slice(Math.max(0, foodStart - 28), foodStart);
  const parts = prefix.split(/和|与|及|还有|并且|然后|、|，|,|。|；|;|\+|配/);
  return parts[parts.length - 1] ?? prefix;
}

function getFoodSuffix(text: string, foodStart: number, foodNameLength: number): string {
  const suffix = text.slice(foodStart + foodNameLength, foodStart + foodNameLength + 18);
  return suffix.split(/和|与|及|还有|并且|然后|、|，|,|。|；|;|\+|配/)[0] ?? suffix;
}

function parseExplicitAmount(segment: string): { kind: "weight" | "volume"; value: number } | null {
  return parseWeightAmount(segment) ?? parseVolumeAmount(segment);
}

function parseWeightAmount(segment: string): { kind: "weight"; value: number } | null {
  if (segment.includes("半斤")) return { kind: "weight", value: 250 };
  const weightMatch = segment.match(/(\d+(?:\.\d+)?)\s*(kg|公斤|千克|g|克|斤|两)/i);
  if (!weightMatch) return null;

  const value = Number(weightMatch[1]);
  const unit = weightMatch[2].toLowerCase();
  if (unit === "kg" || unit === "公斤" || unit === "千克") {
    return { kind: "weight", value: value * 1000 };
  }
  if (unit === "斤") return { kind: "weight", value: value * 500 };
  if (unit === "两") return { kind: "weight", value: value * 50 };
  return { kind: "weight", value };
}

function parseVolumeAmount(segment: string): { kind: "volume"; value: number } | null {
  const volumeMatch = segment.match(/(\d+(?:\.\d+)?)\s*(ml|mL|ML|毫升|cc|l|L|升)/);
  if (!volumeMatch) return null;

  const value = Number(volumeMatch[1]);
  const unit = volumeMatch[2];
  if (unit === "l" || unit === "L" || unit === "升") {
    return { kind: "volume", value: value * 1000 };
  }
  return { kind: "volume", value };
}

function getServingGrams(food: FoodItem): number {
  if (food.servingGrams) return food.servingGrams;
  if (food.unit.includes("100g")) return 100;
  if (food.unit === "个") return 80;
  if (food.unit === "杯") return 250;
  if (food.unit === "碗") return 200;
  return 120;
}

function getServingMl(food: FoodItem): number {
  if (food.servingMl) return food.servingMl;
  if (food.unit === "杯") return 250;
  if (food.unit === "碗") return 300;
  return getServingGrams(food);
}

function getCountUnit(food: FoodItem): string {
  if (food.unit.includes("100g")) return "份";
  return food.unit;
}

function buildMatchedFoodLabel(text: string, food: FoodItem): string {
  const quantity = parseQuantityForFood(text, food);
  if (food.key.startsWith("kfc-hot-spicy-bone-chicken")) {
    return quantity.label ? `${quantity.label} 热辣香骨鸡` : "肯德基热辣香骨鸡";
  }
  return quantity.label ? `${quantity.label} ${food.name}` : food.name;
}

function buildEstimationNotes(text: string, foods: FoodItem[]): string {
  const hasKfcBoneChicken = foods.some((food) => food.key.startsWith("kfc-hot-spicy-bone-chicken"));
  if (!hasKfcBoneChicken) return "";

  const hasExplicitWeight = /(\d+(?:\.\d+)?)\s*(kg|公斤|千克|g|克|斤|两)/i.test(text);
  if (hasExplicitWeight) return "";

  return "热辣香骨鸡未提供明确克重，当前按公开资料中“单块约45-60 kcal”的中间值估算，实际会因门店、大小和裹粉含油量有偏差；若你知道包装克重或实际重量，建议补充克重后重新记录。";
}

function parseCountAmount(segment: string): number | null {
  const normalized = segment.replace(/\s+/g, "");
  if (/^\d+(?:\.\d+)?$/.test(normalized)) return Number(normalized);
  if (/半(个|杯|碗|份|根|片|块|包|袋|勺|汤匙|茶匙)/.test(normalized)) return 0.5;

  const digitWithUnit = normalized.match(/(\d+(?:\.\d+)?)(个|杯|碗|份|根|片|块|包|袋|勺|汤匙|茶匙)/);
  if (digitWithUnit) return Number(digitWithUnit[1]);

  const leadingCount = normalized.match(/^(\d+(?:\.\d+)?)(?=[a-zA-Z\u4e00-\u9fa5])/);
  if (leadingCount) return Number(leadingCount[1]);

  for (const [word, value] of Object.entries(chineseNumbers)) {
    const pattern = new RegExp(`${word}(个|杯|碗|份|根|片|块|包|袋|勺|汤匙|茶匙)`);
    if (pattern.test(normalized)) return value;
  }

  return null;
}

function clampMultiplier(value: number): number {
  if (!Number.isFinite(value) || value <= 0) return 1;
  return roundOne(Math.min(value, 20));
}

function formatAmount(value: number): string {
  return Number.isInteger(value) ? String(value) : String(roundOne(value));
}

function inferMeal(text: string): FoodLogEntry["meal"] {
  if (text.includes("早餐") || text.includes("早上")) return "早餐";
  if (text.includes("午餐") || text.includes("中午")) return "午餐";
  if (text.includes("晚餐") || text.includes("晚上")) return "晚餐";
  if (text.includes("加餐") || text.includes("零食")) return "加餐";
  const hour = new Date().getHours();
  if (hour < 10) return "早餐";
  if (hour < 15) return "午餐";
  if (hour < 20) return "晚餐";
  return "加餐";
}

function buildEvaluation(nutrition: Nutrition, targets: NutritionTargets): string {
  const notes: string[] = [];
  if (nutrition.protein < targets.protein * 0.18) notes.push("蛋白质偏低");
  if (nutrition.carbs > targets.carbs * 0.32) notes.push("碳水偏高");
  if (nutrition.fat > targets.fat * 0.36) notes.push("脂肪偏高");
  if (nutrition.sodium > targets.sodium * 0.32) notes.push("钠偏高");
  if (nutrition.fiber >= 5) notes.push("膳食纤维不错");
  if (!notes.length) notes.push("结构比较均衡");
  return `${notes.join("，")}。建议下一餐补足蔬菜和优质蛋白，饮品优先选择白水或无糖茶。`;
}

function scoreMeal(nutrition: Nutrition, targets: NutritionTargets): number {
  let score = 88;
  if (nutrition.protein < targets.protein * 0.16) score -= 12;
  if (nutrition.carbs > targets.carbs * 0.35) score -= 10;
  if (nutrition.fat > targets.fat * 0.36) score -= 8;
  if (nutrition.sodium > targets.sodium * 0.32) score -= 12;
  if (nutrition.fiber >= 5) score += 5;
  return Math.max(55, Math.min(98, score));
}

function pickWorkoutSlots(exerciseDays: number): number[] {
  const patterns: Record<number, number[]> = {
    0: [],
    1: [2],
    2: [1, 4],
    3: [0, 2, 5],
    4: [0, 2, 4, 6],
    5: [0, 1, 3, 4, 6],
    6: [0, 1, 2, 4, 5, 6],
    7: [0, 1, 2, 3, 4, 5, 6]
  };
  return patterns[Math.min(7, Math.max(0, exerciseDays))];
}

function pickMediumSlots(workoutSlots: number[]): number[] {
  if (!workoutSlots.length) return [2, 5];
  if (workoutSlots.length >= 6) return [];

  const preferred = [1, 3, 5, 6, 2, 4, 0];
  return preferred.filter((slot) => !workoutSlots.includes(slot)).slice(0, 2);
}

function buildEmptyWeeklyPlan(): WeeklyPlanDay[] {
  return ["周一", "周二", "周三", "周四", "周五", "周六", "周日"].map((day) => ({
    day,
    label: "待生成",
    type: "balanced",
    calories: 0,
    carbs: 0,
    protein: 0,
    fat: 0,
    focus: "请先在资料页补全基础信息、选择饮食方式并生成计划。",
    foods: ["等待生成计划"],
    note: "生成计划后这里会同步每日安排。"
  }));
}

function buildMethodPlan(method: FatLossMethod, targets: NutritionTargets): WeeklyPlanDay[] {
  const days = ["周一", "周二", "周三", "周四", "周五", "周六", "周日"];
  const templates = methodTemplates(method);

  return days.map((day, index) => {
    const template = templates[index % templates.length];
    const calories = Math.round(targets.calories * template.calorieRatio);
    const protein = Math.round(targets.protein * template.proteinRatio);
    const carbs = Math.round(targets.carbs * template.carbRatio);
    const fat = Math.max(20, Math.round((calories - protein * 4 - carbs * 4) / 9));

    return {
      day,
      label: template.label,
      type: template.type,
      calories,
      carbs,
      protein,
      fat,
      focus: template.focus,
      foods: template.foods,
      note: template.note
    };
  });
}

function methodTemplates(method: FatLossMethod): Array<{
  label: string;
  type: WeeklyPlanDay["type"];
  calorieRatio: number;
  proteinRatio: number;
  carbRatio: number;
  focus: string;
  foods: string[];
  note: string;
}> {
  if (method === "mediterranean") {
    return [
      methodTemplate("地中海鱼类日", "mediterranean", 1, 1, 1, "鱼类、全谷物、橄榄油和大量蔬菜。", ["三文鱼 / 鳕鱼", "糙米或全麦面", "彩椒番茄", "橄榄油拌菜", "无糖酸奶"], "脂肪来源以橄榄油、坚果和鱼类为主。"),
      methodTemplate("豆类高纤日", "mediterranean", 0.96, 1, 0.95, "用豆类和全谷物提高饱腹感。", ["鹰嘴豆 / 豆腐", "全麦卷饼", "绿叶菜", "坚果少量", "水果一份"], "保持膳食纤维和蛋白质，不用极端低碳。")
    ];
  }

  if (method === "antiInflammatory") {
    return [
      methodTemplate("深色蔬果日", "antiInflammatory", 1, 1, 0.95, "增加多酚、膳食纤维和 Omega-3 来源。", ["深色绿叶菜", "蓝莓 / 橙子", "鱼虾 / 豆腐", "燕麦 / 糙米", "坚果少量"], "减少油炸、高糖饮料和高度加工零食。"),
      methodTemplate("高纤豆谷日", "antiInflammatory", 0.96, 1, 1, "豆类、全谷物和菌菇帮助稳定饱腹。", ["豆腐 / 豆类", "菌菇", "杂粮饭", "番茄", "无糖茶"], "烹调尽量清淡，优先蒸煮炖烤。")
    ];
  }

  if (method === "fasting168") {
    return [
      methodTemplate("进食窗口日", "fasting", 1, 1.04, 0.95, "8 小时进食窗口内完成两餐一加餐。", ["第一餐高蛋白", "第二餐蔬菜+主食", "无糖酸奶 / 鸡蛋", "白水", "无糖茶"], "轻断食不是少吃蛋白；进食窗口内仍要吃够。"),
      methodTemplate("训练窗口日", "fasting", 1.02, 1.06, 1.05, "训练前后安排主食和蛋白质。", ["鸡胸肉 / 牛肉", "米饭 / 土豆", "绿叶菜", "香蕉", "水"], "避免把高强度训练放在长时间空腹末端。")
    ];
  }

  if (method === "ketogenic") {
    return [
      methodTemplate("低碳高脂日", "keto", 1, 1, 1, "控制碳水，优先保证蛋白和低碳蔬菜。", ["鸡蛋", "鱼虾 / 牛肉", "豆腐", "绿叶菜", "牛油果少量"], "糖尿病、服药、肾病、孕期人群需医生或注册营养师评估。"),
      methodTemplate("电解质关注日", "keto", 0.98, 1, 0.9, "关注水分、电解质和低碳蔬菜摄入。", ["鸡腿 / 鱼", "菠菜", "菌菇", "坚果少量", "无糖茶"], "如出现明显不适，应停止自行推进并寻求专业帮助。")
    ];
  }

  if (method === "balanced") {
    return [
      methodTemplate("均衡维持日", "balanced", 1, 1, 1, "每餐有蛋白、主食、蔬菜和适量脂肪，热量接近维持水平。", ["鸡胸肉 / 鱼", "一碗米饭或杂粮", "绿叶菜", "豆腐", "水果一份"], "适合稳定作息和饮食质量，不刻意制造大热量缺口。"),
      methodTemplate("高蛋白均衡日", "balanced", 0.98, 1.08, 0.95, "提高蛋白质比例，兼顾饱腹、训练恢复和饮食弹性。", ["牛肉 / 鸡蛋", "菌菇", "杂粮饭", "蔬菜汤", "无糖酸奶"], "训练日可把主食放在训练前后。")
    ];
  }

  if (method === "muscleGain") {
    return [
      methodTemplate("训练增肌日", "muscleGain", 1.04, 1.04, 1.08, "热量小幅盈余，训练前后安排碳水和蛋白质。", ["鸡胸肉 / 牛肉", "米饭 / 土豆", "鸡蛋", "绿叶菜", "牛奶 / 无糖酸奶"], "目标是支持抗阻训练恢复和肌肉合成，避免无限制脏增重。"),
      methodTemplate("恢复增肌日", "muscleGain", 0.98, 1, 0.96, "休息日维持较高蛋白，热量略低于训练日但仍高于减脂方案。", ["鱼虾 / 牛肉", "杂粮饭", "豆腐", "菌菇", "坚果少量"], "体重上涨过快时优先减少油脂和零食，而不是砍掉蛋白。")
    ];
  }

  return [
    methodTemplate("生活化工作日", "lifestyle", 1, 1, 1, "正常吃饭，控制总量，保证蛋白和蔬菜。", ["食堂瘦肉", "半碗米饭", "绿叶菜", "豆腐 / 鸡蛋", "无糖茶"], "适合长期坚持，保留社交和外食弹性。"),
    methodTemplate("外食修正日", "lifestyle", 0.96, 1.05, 0.9, "外卖或聚餐后，用清淡高蛋白餐修正。", ["卤牛肉少量", "鸡蛋", "大量蔬菜", "菌菇", "白水"], "少汤底、少酱汁、少油炸，先保蛋白。")
  ];
}

function methodTemplate(
  label: string,
  type: WeeklyPlanDay["type"],
  calorieRatio: number,
  proteinRatio: number,
  carbRatio: number,
  focus: string,
  foods: string[],
  note: string
) {
  return { label, type, calorieRatio, proteinRatio, carbRatio, focus, foods, note };
}

function foodsForCycle(type: CycleType): string[] {
  if (type === "high") return ["米饭 / 土豆", "鸡胸肉", "香蕉", "绿叶菜", "无糖酸奶"];
  if (type === "medium") return ["半碗米饭", "牛肉 / 鱼", "豆腐", "菌菇", "苹果"];
  return ["鸡蛋", "鱼虾 / 豆腐", "大量绿叶菜", "牛油果少量", "无糖茶"];
}
