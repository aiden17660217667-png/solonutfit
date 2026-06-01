import { nutritionPercent } from "@/lib/nutrition/nutrition";

interface ProgressBarProps {
  label: string;
  value: number;
  target: number;
  unit: string;
  color?: string;
}

export default function ProgressBar({ label, value, target, unit, color = "bg-mint" }: ProgressBarProps) {
  const percent = nutritionPercent(value, target);

  return (
    <div>
      <div className="mb-2 flex items-center justify-between gap-3 text-sm">
        <span className="font-bold text-ink">{label}</span>
        <span className="text-slate-500">
          {Math.round(value)} / {Math.round(target)} {unit}
        </span>
      </div>
      <div className="h-3 overflow-hidden rounded-full bg-slate-100">
        <div className={`h-full rounded-full ${color} transition-all duration-500`} style={{ width: `${percent}%` }} />
      </div>
    </div>
  );
}
