import { Clock3 } from "lucide-react";
import type { FoodLogEntry } from "@/types/nutrition";

export default function LogTimeline({ logs }: { logs: FoodLogEntry[] }) {
  if (!logs.length) {
    return (
      <div className="rounded-lg bg-white p-5 text-sm text-slate-500 shadow-soft ring-1 ring-slate-100">
        今天还没有饮食记录。
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {logs.map((log) => (
        <article key={log.id} className="rounded-lg bg-white p-4 shadow-soft ring-1 ring-slate-100">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="rounded-lg bg-aqua/10 px-2.5 py-1 text-xs font-black text-aqua">{log.meal}</span>
              <span className="text-sm font-bold text-ink">{log.text}</span>
            </div>
            <span className="flex items-center gap-1 text-xs text-slate-400">
              <Clock3 size={14} />
              {new Date(log.createdAt).toLocaleTimeString("zh-CN", { hour: "2-digit", minute: "2-digit" })}
            </span>
          </div>
          <div className="grid gap-2 text-sm sm:grid-cols-4">
            <Metric label="热量" value={`${log.nutrition.calories} kcal`} />
            <Metric label="蛋白质" value={`${Math.round(log.nutrition.protein)} g`} />
            <Metric label="碳水" value={`${Math.round(log.nutrition.carbs)} g`} />
            <Metric label="钠" value={`${log.nutrition.sodium} mg`} />
          </div>
          <p className="mt-3 text-sm leading-6 text-slate-600">{log.evaluation}</p>
        </article>
      ))}
    </div>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg bg-slate-50 px-3 py-2">
      <span className="block text-xs text-slate-500">{label}</span>
      <span className="font-black text-ink">{value}</span>
    </div>
  );
}
