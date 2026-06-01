interface MacroDonutProps {
  protein: number;
  carbs: number;
  fat: number;
}

export default function MacroDonut({ protein, carbs, fat }: MacroDonutProps) {
  const total = protein + carbs + fat;
  const safeTotal = Math.max(total, 1);
  const proteinDeg = (protein / safeTotal) * 360;
  const carbsDeg = proteinDeg + (carbs / safeTotal) * 360;

  return (
    <div className="flex items-center gap-5">
      <div
        className="relative h-32 w-32 shrink-0 rounded-full"
        style={{
          background: `conic-gradient(#0f766e 0deg ${proteinDeg}deg, #0891b2 ${proteinDeg}deg ${carbsDeg}deg, #f97316 ${carbsDeg}deg 360deg)`
        }}
        aria-label="三大营养素分布图"
      >
        <div className="absolute inset-4 grid place-items-center rounded-full bg-white text-center shadow-inner">
          <span className="text-xs font-bold text-slate-500">宏量</span>
          <span className="text-lg font-black text-ink">{Math.round(total)}g</span>
        </div>
      </div>
      <div className="space-y-3 text-sm">
        <Legend color="bg-mint" label="蛋白质" value={`${Math.round(protein)}g`} />
        <Legend color="bg-aqua" label="碳水" value={`${Math.round(carbs)}g`} />
        <Legend color="bg-coral" label="脂肪" value={`${Math.round(fat)}g`} />
      </div>
    </div>
  );
}

function Legend({ color, label, value }: { color: string; label: string; value: string }) {
  return (
    <div className="flex items-center gap-2">
      <span className={`h-3 w-3 rounded-full ${color}`} />
      <span className="min-w-14 font-semibold text-slate-600">{label}</span>
      <span className="font-black text-ink">{value}</span>
    </div>
  );
}
