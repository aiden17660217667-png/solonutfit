import { Sparkles } from "lucide-react";
import LogTimeline from "@/components/ui/LogTimeline";
import PageHeader from "@/components/ui/PageHeader";
import RecommendationCard from "@/components/ui/RecommendationCard";
import { useAppData } from "@/app/AppProvider";
import type { FoodLogEntry } from "@/types/nutrition";
import { buildRecommendation } from "@/lib/nutrition/nutrition";

export default function RecommendationPage() {
  const { profile, targets, totals, logs, addLog } = useAppData();
  const recommendation = buildRecommendation(totals, targets, profile, logs.length);
  const hasLogs = logs.length > 0;

  function applyRecommendation() {
    const entry: FoodLogEntry = {
      id: crypto.randomUUID(),
      text: recommendation.items.join("、"),
      meal: getRecommendationMeal(recommendation.timing),
      createdAt: new Date().toISOString(),
      nutrition: {
        calories: recommendation.calories,
        protein: recommendation.protein,
        carbs: recommendation.carbs,
        fat: recommendation.fat,
        sodium: recommendation.sodium,
        water: 520,
        fiber: 8,
        vitamins: ["A", "C", "钾", "B族"]
      },
      matchedFoods: recommendation.items,
      evaluation: "已按推荐餐记入，蛋白质、蔬菜和水分会同步更新到仪表盘。",
      score: 90
    };
    addLog(entry);
  }

  return (
    <section>
      <PageHeader
        eyebrow="Next Meal"
        title={hasLogs ? "下一餐推荐" : "早餐推荐"}
        description={
          hasLogs
            ? "系统会比较今日摄入和目标缺口，优先修正蛋白质、碳水、脂肪、钠与水分的偏差。"
            : "今天还没有饮食记录，系统会先给出早餐建议；记录之后再切换为下一餐推荐。"
        }
      />

      <div className="grid gap-5 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="space-y-5">
          <RecommendationCard recommendation={recommendation} onApply={applyRecommendation} />
          <div className="rounded-lg bg-white p-5 shadow-soft ring-1 ring-slate-100">
            <div className="mb-4 flex items-center gap-2">
              <Sparkles className="text-mint" size={22} />
              <h2 className="text-lg font-black text-ink">当前判断</h2>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <Judgement label="热量缺口" value={`${Math.max(0, targets.calories - totals.calories)} kcal`} />
              <Judgement label="蛋白缺口" value={`${Math.max(0, Math.round(targets.protein - totals.protein))} g`} />
              <Judgement label="碳水剩余" value={`${Math.max(0, Math.round(targets.carbs - totals.carbs))} g`} />
              <Judgement label="钠剩余" value={`${Math.max(0, Math.round(targets.sodium - totals.sodium))} mg`} />
            </div>
          </div>
        </div>

        <div>
          <h2 className="mb-3 text-lg font-black text-ink">已吃内容</h2>
          <LogTimeline logs={logs} />
        </div>
      </div>
    </section>
  );
}

function Judgement({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg bg-slate-50 p-4">
      <div className="text-sm font-semibold text-slate-500">{label}</div>
      <div className="mt-1 text-xl font-black text-ink">{value}</div>
    </div>
  );
}

function getRecommendationMeal(timing: string): FoodLogEntry["meal"] {
  if (timing.includes("早餐")) return "早餐";
  if (timing.includes("午餐")) return "午餐";
  if (timing.includes("晚餐")) return "晚餐";
  return "加餐";
}
