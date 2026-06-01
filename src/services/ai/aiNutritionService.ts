import type { FoodLogEntry, Nutrition, NutritionTargets, UserProfile } from "@/types/nutrition";
import { analyzeFoodText, buildRecommendation } from "@/lib/nutrition/nutrition";

export interface MealAnalysisResult {
  entry: FoodLogEntry;
  source: "ai" | "local";
  note: string;
  sources: NutritionSource[];
}

export interface NutritionSource {
  title: string;
  url: string;
}

interface AiMealAnalysis {
  meal: FoodLogEntry["meal"];
  nutrition: Nutrition;
  matchedFoods: string[];
  evaluation: string;
  score: number;
  confidence?: number;
  assumptions?: string[];
  sources?: NutritionSource[];
}

export async function analyzeMealText(text: string, targets: NutritionTargets): Promise<MealAnalysisResult> {
  const localEntry = analyzeFoodText(text, targets);

  try {
    const response = await fetch("/api/analyze-meal", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text, targets })
    });

    if (!response.ok) {
      return {
        entry: localEntry,
        source: "local",
        note: "已完成营养估算。",
        sources: []
      };
    }

    const aiResult = (await response.json()) as AiMealAnalysis;
    return {
      entry: normalizeAiEntry(text, aiResult, localEntry),
      source: "ai",
      note: buildAiNote(aiResult),
      sources: normalizeSources(aiResult.sources)
    };
  } catch {
    await mockLatency();
    return {
      entry: localEntry,
      source: "local",
      note: "已完成营养估算。",
      sources: []
    };
  }
}

export async function getNextMealRecommendation(
  totals: Nutrition,
  targets: NutritionTargets,
  profile: UserProfile
) {
  await mockLatency();
  return buildRecommendation(totals, targets, profile);
}

function mockLatency() {
  return new Promise((resolve) => window.setTimeout(resolve, 280));
}

function normalizeAiEntry(text: string, aiResult: AiMealAnalysis, fallback: FoodLogEntry): FoodLogEntry {
  const nutrition = sanitizeNutrition(aiResult.nutrition, fallback.nutrition);
  return {
    id: crypto.randomUUID(),
    text,
    meal: aiResult.meal || fallback.meal,
    createdAt: new Date().toISOString(),
    nutrition,
    matchedFoods: aiResult.matchedFoods?.length ? aiResult.matchedFoods : fallback.matchedFoods,
    evaluation: aiResult.evaluation || fallback.evaluation,
    score: clamp(Math.round(aiResult.score || fallback.score), 0, 100)
  };
}

function sanitizeNutrition(nutrition: Nutrition | undefined, fallback: Nutrition): Nutrition {
  if (!nutrition) return fallback;
  return {
    calories: clamp(Math.round(nutrition.calories || 0), 0, 6000),
    protein: roundOne(clamp(nutrition.protein || 0, 0, 400)),
    carbs: roundOne(clamp(nutrition.carbs || 0, 0, 900)),
    fat: roundOne(clamp(nutrition.fat || 0, 0, 400)),
    sodium: clamp(Math.round(nutrition.sodium || 0), 0, 12000),
    water: clamp(Math.round(nutrition.water || 0), 0, 5000),
    fiber: roundOne(clamp(nutrition.fiber || 0, 0, 120)),
    vitamins: Array.isArray(nutrition.vitamins) && nutrition.vitamins.length ? nutrition.vitamins.slice(0, 8) : fallback.vitamins
  };
}

function buildAiNote(aiResult: AiMealAnalysis) {
  const confidence = typeof aiResult.confidence === "number" ? `置信度 ${Math.round(aiResult.confidence * 100)}%。` : "";
  const assumptions = aiResult.assumptions?.length ? `估算假设：${aiResult.assumptions.slice(0, 2).join("；")}。` : "";
  return `已使用大模型解析用量。${confidence}${assumptions}`;
}

function normalizeSources(sources: NutritionSource[] | undefined) {
  if (!Array.isArray(sources)) return [];
  const seen = new Set<string>();
  return sources
    .filter((source) => source?.url && !seen.has(source.url) && seen.add(source.url))
    .slice(0, 6)
    .map((source) => ({ title: source.title || source.url, url: source.url }));
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function roundOne(value: number) {
  return Math.round(value * 10) / 10;
}
