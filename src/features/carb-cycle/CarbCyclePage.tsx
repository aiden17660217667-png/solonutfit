import { Clock3, Dumbbell, Flame, HeartPulse, Leaf, Moon, Salad, SunMedium, Trophy } from "lucide-react";
import type { ElementType } from "react";
import PageHeader from "@/components/ui/PageHeader";
import { useAppData } from "@/app/AppProvider";
import type { WeeklyPlanDay } from "@/types/nutrition";
import { generateWeeklyDietPlan, getFatLossMethodLabel, getFatLossMethodNote } from "@/lib/nutrition/nutrition";

const typeMeta: Record<WeeklyPlanDay["type"], { icon: ElementType; className: string }> = {
  high: { icon: Dumbbell, className: "bg-mint text-white" },
  medium: { icon: SunMedium, className: "bg-aqua text-white" },
  low: { icon: Moon, className: "bg-ink text-white" },
  balanced: { icon: Salad, className: "bg-aqua text-white" },
  fasting: { icon: Clock3, className: "bg-ink text-white" },
  keto: { icon: Flame, className: "bg-rosewood text-white" },
  mediterranean: { icon: Leaf, className: "bg-mint text-white" },
  antiInflammatory: { icon: HeartPulse, className: "bg-coral text-white" },
  lifestyle: { icon: SunMedium, className: "bg-lemon text-ink" },
  muscleGain: { icon: Trophy, className: "bg-mint text-white" }
};

export default function CarbCyclePage() {
  const { profile, targets, isPlanGenerated } = useAppData();
  const weeklyPlan = generateWeeklyDietPlan(profile, targets);
  const methodLabel = getFatLossMethodLabel(profile.fatLossMethod);
  const methodNote = getFatLossMethodNote(profile.fatLossMethod);

  return (
    <section>
      <PageHeader
        eyebrow="Weekly Plan"
        title={isPlanGenerated ? `${methodLabel}每日安排` : "每日饮食计划"}
        description="根据资料页选择的饮食方式，生成 7 天热量、宏量营养素和食物方向。"
      />

      <div className="mb-5 grid gap-4 md:grid-cols-3">
        <PlanSummary title="方法定位" text={methodNote} />
        <PlanSummary title="权威原则" text="先明确能量目标：减脂需要热量缺口，平衡膳食接近维持，增肌需要小幅盈余；同时保证足量蛋白、蔬菜水果和可持续执行。" />
        <PlanSummary title="安全边界" text="糖尿病、肾病、孕期、进食障碍史或正在用药时，不建议自行执行生酮或长时间禁食。" />
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-7">
        {weeklyPlan.map((day) => {
          const meta = typeMeta[day.type];
          const Icon = meta.icon;
          return (
            <article key={day.day} className="rounded-lg bg-white p-4 shadow-soft ring-1 ring-slate-100">
              <div className="mb-4 flex items-center justify-between gap-3">
                <h2 className="text-lg font-black text-ink">{day.day}</h2>
                <span className={`grid h-9 w-9 place-items-center rounded-lg ${meta.className}`}>
                  <Icon size={18} />
                </span>
              </div>
              <span className={`inline-flex rounded-lg px-3 py-1 text-xs font-black ${meta.className}`}>{day.label}</span>
              <div className="mt-4 space-y-2 text-sm">
                <Macro label="热量" value={`${day.calories} kcal`} />
                <Macro label="碳水" value={`${day.carbs} g`} />
                <Macro label="蛋白质" value={`${day.protein} g`} />
                <Macro label="脂肪" value={`${day.fat} g`} />
              </div>
              <p className="mt-4 text-sm leading-6 text-slate-600">{day.focus}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                {day.foods.map((food) => (
                  <span key={food} className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-600">
                    {food}
                  </span>
                ))}
              </div>
              <p className="mt-3 text-xs leading-5 text-slate-500">{day.note}</p>
            </article>
          );
        })}
      </div>
    </section>
  );
}

function PlanSummary({ title, text }: { title: string; text: string }) {
  return (
    <div className="rounded-lg bg-white p-5 shadow-soft ring-1 ring-slate-100">
      <div className="mb-3 flex items-center gap-3">
        <span className="grid h-10 w-10 place-items-center rounded-lg bg-ink text-white">
          <Salad size={20} />
        </span>
        <h2 className="text-lg font-black text-ink">{title}</h2>
      </div>
      <p className="text-sm leading-6 text-slate-600">{text}</p>
    </div>
  );
}

function Macro({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-lg bg-slate-50 px-3 py-2">
      <span className="text-slate-500">{label}</span>
      <span className="font-black text-ink">{value}</span>
    </div>
  );
}
