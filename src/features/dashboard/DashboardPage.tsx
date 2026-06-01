import { AlertTriangle, Droplets, Target, Trophy } from "lucide-react";
import MacroDonut from "@/components/ui/MacroDonut";
import PageHeader from "@/components/ui/PageHeader";
import ProgressBar from "@/components/ui/ProgressBar";
import RecommendationCard from "@/components/ui/RecommendationCard";
import StatCard from "@/components/ui/StatCard";
import { useAppData } from "@/app/AppProvider";
import { buildRecommendation, nutritionPercent } from "@/lib/nutrition/nutrition";

export default function Dashboard() {
  const { profile, targets, totals, logs, isPlanGenerated } = useAppData();
  const remainingCalories = isPlanGenerated ? Math.max(0, targets.calories - totals.calories) : 0;
  const score = calculateDailyScore();
  const recommendation = buildRecommendation(totals, targets, profile, logs.length);
  const sodiumPercent = nutritionPercent(totals.sodium, targets.sodium);

  function calculateDailyScore() {
    if (!isPlanGenerated || targets.calories <= 0) return 0;
    const calorieBalance = Math.abs(targets.calories - totals.calories) / targets.calories;
    const proteinProgress = Math.min(1, totals.protein / targets.protein);
    const sodiumPenalty = totals.sodium > targets.sodium ? 0.16 : 0;
    return Math.max(58, Math.round(70 + proteinProgress * 22 - calorieBalance * 14 - sodiumPenalty * 100));
  }

  return (
    <section>
      <PageHeader
        eyebrow="Dashboard"
        title="今日营养驾驶舱"
        description="根据当前身体数据和已记录饮食，实时追踪热量、宏量营养素、水分、钠摄入与下一餐方向。"
      />

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="今日目标"
          value={`${targets.calories} kcal`}
          hint={isPlanGenerated ? "基于 BMR、活动量和饮食方式计算" : "资料页生成计划后同步"}
          tone="mint"
        />
        <StatCard label="已摄入" value={`${totals.calories} kcal`} hint={`${logs.length} 条饮食记录已计入`} tone="aqua" />
        <StatCard
          label="剩余热量"
          value={`${remainingCalories} kcal`}
          hint={isPlanGenerated ? "建议分配给下一餐和加餐" : "等待每日目标生成"}
          tone="lemon"
        />
        <StatCard
          label="饮食评分"
          value={`${score} / 100`}
          hint={isPlanGenerated ? (score >= 85 ? "今日节奏很好" : "下一餐还有优化空间") : "记录饮食后开始评分"}
          tone="coral"
        />
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-[1.2fr_0.8fr]">
        <div className="rounded-lg bg-white p-5 shadow-soft ring-1 ring-slate-100">
          <div className="mb-5 flex items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-black text-ink">宏量营养素进度</h2>
              <p className="mt-1 text-sm text-slate-500">蛋白质优先达标，碳水和脂肪维持在目标区间。</p>
            </div>
            <Target className="text-mint" size={24} />
          </div>
          <div className="grid gap-6 lg:grid-cols-[0.8fr_1.2fr] lg:items-center">
            <MacroDonut protein={totals.protein} carbs={totals.carbs} fat={totals.fat} />
            <div className="space-y-4">
              <ProgressBar label="蛋白质" value={totals.protein} target={targets.protein} unit="g" color="bg-mint" />
              <ProgressBar label="碳水" value={totals.carbs} target={targets.carbs} unit="g" color="bg-aqua" />
              <ProgressBar label="脂肪" value={totals.fat} target={targets.fat} unit="g" color="bg-coral" />
            </div>
          </div>
        </div>

        <div className="space-y-5">
          <div className="rounded-lg bg-white p-5 shadow-soft ring-1 ring-slate-100">
            <div className="mb-4 flex items-center justify-between gap-3">
              <h2 className="text-lg font-black text-ink">水分摄入</h2>
              <Droplets className="text-aqua" size={24} />
            </div>
            <ProgressBar label="饮水 + 食物水分" value={totals.water} target={targets.water} unit="ml" color="bg-aqua" />
            <p className="mt-3 text-sm text-slate-500">
              {isPlanGenerated ? `还差 ${Math.max(0, targets.water - totals.water)} ml，运动日建议额外补 300-500 ml。` : "生成计划后显示每日水分目标。"}
            </p>
          </div>

          <div
            className={`rounded-lg p-5 shadow-soft ring-1 ${
              sodiumPercent >= 80 ? "bg-rose-50 ring-rose-100" : "bg-white ring-slate-100"
            }`}
          >
            <div className="mb-4 flex items-center justify-between gap-3">
              <h2 className="text-lg font-black text-ink">钠摄入提醒</h2>
              <AlertTriangle className={sodiumPercent >= 80 ? "text-rosewood" : "text-lemon"} size={24} />
            </div>
            <ProgressBar label="钠" value={totals.sodium} target={targets.sodium} unit="mg" color={sodiumPercent >= 80 ? "bg-rosewood" : "bg-lemon"} />
            <p className="mt-3 text-sm text-slate-600">
              {!isPlanGenerated
                ? "生成计划后显示每日钠上限。"
                : sodiumPercent >= 80
                  ? "今天钠摄入偏高，下一餐避开汤粉面、卤味和重口调料。"
                  : "钠摄入仍在可控范围，保持清淡烹饪。"}
            </p>
          </div>
        </div>
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-[0.85fr_1.15fr]">
        <div className="rounded-lg bg-white p-5 shadow-soft ring-1 ring-slate-100">
          <div className="mb-4 flex items-center gap-2">
            <Trophy className="text-coral" size={22} />
            <h2 className="text-lg font-black text-ink">今日评分拆解</h2>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <ScoreItem
              label="热量控制"
              value={
                isPlanGenerated && targets.calories > 0
                  ? `${Math.max(0, 100 - Math.round((Math.abs(targets.calories - totals.calories) / targets.calories) * 100))}%`
                  : "0%"
              }
            />
            <ScoreItem label="蛋白达成" value={`${nutritionPercent(totals.protein, targets.protein)}%`} />
            <ScoreItem label="水分达成" value={`${nutritionPercent(totals.water, targets.water)}%`} />
            <ScoreItem label="钠风险" value={sodiumPercent >= 80 ? "偏高" : "正常"} />
          </div>
        </div>

        <RecommendationCard recommendation={recommendation} />
      </div>
    </section>
  );
}

function ScoreItem({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg bg-slate-50 p-4">
      <div className="text-sm font-semibold text-slate-500">{label}</div>
      <div className="mt-1 text-xl font-black text-ink">{value}</div>
    </div>
  );
}
