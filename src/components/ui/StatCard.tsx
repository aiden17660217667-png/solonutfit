interface StatCardProps {
  label: string;
  value: string;
  hint: string;
  tone?: "mint" | "aqua" | "lemon" | "coral" | "rose";
}

const tones = {
  mint: "bg-mint/10 text-mint",
  aqua: "bg-aqua/10 text-aqua",
  lemon: "bg-lemon/20 text-amber-700",
  coral: "bg-coral/10 text-coral",
  rose: "bg-rosewood/10 text-rosewood"
};

export default function StatCard({ label, value, hint, tone = "mint" }: StatCardProps) {
  return (
    <article className="rounded-lg bg-white p-4 shadow-soft ring-1 ring-slate-100">
      <div className={`mb-4 inline-flex rounded-lg px-2.5 py-1 text-xs font-black ${tones[tone]}`}>{label}</div>
      <div className="text-2xl font-black text-ink sm:text-3xl">{value}</div>
      <p className="mt-2 text-sm text-slate-500">{hint}</p>
    </article>
  );
}
