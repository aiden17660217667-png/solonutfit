import { Droplets, Flame, ShieldCheck, Utensils } from "lucide-react";
import type { ReactNode } from "react";
import type { MealRecommendation } from "@/types/nutrition";

interface RecommendationCardProps {
  recommendation: MealRecommendation;
  onApply?: () => void;
}

export default function RecommendationCard({ recommendation, onApply }: RecommendationCardProps) {
  return (
    <article className="rounded-lg bg-ink p-5 text-white shadow-soft">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="mb-3 inline-flex items-center gap-2 rounded-lg bg-white/10 px-3 py-1 text-xs font-black text-teal-100">
            <Utensils size={14} />
            {recommendation.timing}
          </div>
          <h2 className="text-2xl font-black">{recommendation.title}</h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-200">{recommendation.reason}</p>
        </div>
        {onApply ? (
          <button
            onClick={onApply}
            className="rounded-lg bg-white px-4 py-2 text-sm font-black text-ink transition hover:bg-teal-50"
          >
            记录此餐
          </button>
        ) : null}
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-4">
        <Pill icon={<Flame size={16} />} label="热量" value={`${recommendation.calories} kcal`} />
        <Pill icon={<ShieldCheck size={16} />} label="蛋白质" value={`${Math.round(recommendation.protein)} g`} />
        <Pill icon={<Utensils size={16} />} label="碳水 / 脂肪" value={`${Math.round(recommendation.carbs)} / ${Math.round(recommendation.fat)} g`} />
        <Pill icon={<Droplets size={16} />} label="钠" value={`${Math.round(recommendation.sodium)} mg`} />
      </div>

      <div className="mt-5 flex flex-wrap gap-2">
        {recommendation.tags.map((tag) => (
          <span key={tag} className="rounded-lg bg-white/10 px-3 py-1 text-xs font-bold text-teal-100">
            {tag}
          </span>
        ))}
      </div>

      <div className="mt-5 grid gap-2 sm:grid-cols-2 lg:grid-cols-5">
        {recommendation.items.map((item) => (
          <div key={item} className="rounded-lg bg-white/10 px-3 py-3 text-sm font-semibold text-white">
            {item}
          </div>
        ))}
      </div>
    </article>
  );
}

function Pill({ icon, label, value }: { icon: ReactNode; label: string; value: string }) {
  return (
    <div className="rounded-lg bg-white/10 p-3">
      <div className="mb-1 flex items-center gap-2 text-xs font-bold text-teal-100">
        {icon}
        {label}
      </div>
      <div className="font-black text-white">{value}</div>
    </div>
  );
}
