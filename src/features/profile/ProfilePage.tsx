import { Save } from "lucide-react";
import { FormEvent, useState } from "react";
import PageHeader from "@/components/ui/PageHeader";
import { useAppData } from "@/app/AppProvider";
import type { ActivityLevel, FatLossMethod, NumericProfileValue, Pace, Sex, UserProfile } from "@/types/nutrition";
import { getFatLossMethodLabel, isProfileComplete, requiresGoalFields, zeroTargets } from "@/lib/nutrition/nutrition";

export default function ProfilePage() {
  const { profile, targets, isPlanGenerated, updateProfile } = useAppData();
  const [draft, setDraft] = useState<UserProfile>(profile);
  const [saved, setSaved] = useState(false);
  const [feedback, setFeedback] = useState("");
  const preview = isPlanGenerated ? targets : zeroTargets;
  const draftComplete = isProfileComplete(draft);
  const showGoalFields = requiresGoalFields(draft.fatLossMethod);

  function updateField<Key extends keyof UserProfile>(key: Key, value: UserProfile[Key]) {
    setSaved(false);
    setFeedback("");
    setDraft((current) => ({ ...current, [key]: value }));
  }

  function updateDietMethod(value: FatLossMethod) {
    setSaved(false);
    setFeedback("");
    setDraft((current) => ({
      ...current,
      fatLossMethod: value,
      goalWeight: requiresGoalFields(value) ? current.goalWeight : "",
      pace: requiresGoalFields(value) ? current.pace : ""
    }));
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    if (!draftComplete) {
      setSaved(false);
      setFeedback(
        showGoalFields
          ? "请先补全基础数字，并选择性别、日常活动量、目标速度和饮食方式。"
          : "请先补全基础数字，并选择性别、日常活动量和饮食方式。"
      );
      return;
    }

    updateProfile(draft);
    setSaved(true);
    setFeedback("计划已更新，仪表盘和每日计划已同步。");
  }

  return (
    <section>
      <PageHeader
        eyebrow="Profile"
        title="生成个性化饮食计划"
        description="填写身体数据和目标后，系统会根据饮食方式计算每日热量、宏量营养素、水分和钠目标。"
      />

      <div className="grid gap-5 lg:grid-cols-[1.2fr_0.8fr]">
        <form onSubmit={submit} className="rounded-lg bg-white p-5 shadow-soft ring-1 ring-slate-100">
          <div className="mb-4">
            <SelectField
              label="饮食方式"
              value={draft.fatLossMethod}
              options={[
                { label: "生活化减脂", value: "lifestyle" },
                { label: "平衡膳食模式", value: "balanced" },
                { label: "增肌饮食", value: "muscleGain" },
                { label: "地中海饮食（Mediterranean diet）", value: "mediterranean" },
                { label: "抗炎饮食", value: "antiInflammatory" },
                { label: "16+8 轻断食", value: "fasting168" },
                { label: "碳循环饮食", value: "carbCycle" },
                { label: "生酮饮食（糖尿病/用药人群需医生评估）", value: "ketogenic" }
              ]}
              onChange={(value) => updateDietMethod(value as FatLossMethod)}
            />
            <p className="mt-2 text-xs leading-5 text-slate-500">
              选择后会同步到最后的每日计划页。增肌饮食会使用小幅热量盈余，平衡膳食接近维持热量，减脂类方式会形成热量缺口。生酮和轻断食不适合作为所有人的默认方案，有慢病、孕期、肾病或正在用药时请先咨询医生或注册营养师。
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <NumberField label="身高 cm" value={draft.height} onChange={(value) => updateField("height", value)} />
            <NumberField label="体重 kg" value={draft.weight} onChange={(value) => updateField("weight", value)} />
            <NumberField label="年龄" value={draft.age} onChange={(value) => updateField("age", value)} />
            <SelectField
              label="性别"
              value={draft.sex}
              options={[
                { label: "女性", value: "female" },
                { label: "男性", value: "male" }
              ]}
              onChange={(value) => updateField("sex", value as Sex)}
            />
            <NumberField
              label="每周运动次数"
              value={draft.exerciseDays}
              min={0}
              max={7}
              onChange={(value) => updateField("exerciseDays", value)}
            />
            {showGoalFields ? (
              <NumberField label="目标体重 kg" value={draft.goalWeight} onChange={(value) => updateField("goalWeight", value)} />
            ) : null}
            <SelectField
              label="日常活动量"
              value={draft.activityLevel}
              options={[
                { label: "久坐", value: "sedentary" },
                { label: "轻度活动", value: "light" },
                { label: "中等活动", value: "moderate" },
                { label: "高活动量", value: "active" }
              ]}
              onChange={(value) => updateField("activityLevel", value as ActivityLevel)}
            />
            {showGoalFields ? (
              <SelectField
                label="目标速度"
                value={draft.pace}
                options={[
                  { label: "温和", value: "gentle" },
                  { label: "标准", value: "standard" },
                  { label: "快速", value: "fast" }
                ]}
                onChange={(value) => updateField("pace", value as Pace)}
              />
            ) : null}
          </div>

          <div className="mt-5">
            <label className="mb-2 block text-sm font-black text-ink" htmlFor="allergies">
              忌口或过敏食物
            </label>
            <textarea
              id="allergies"
              value={draft.allergies}
              onChange={(event) => updateField("allergies", event.target.value)}
              placeholder="例如：花生、海鲜、乳糖不耐受"
              className="min-h-24 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-3 text-sm text-ink"
            />
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-3">
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-lg bg-ink px-5 py-3 text-sm font-black text-white shadow-soft transition hover:bg-slate-800"
            >
              <Save size={18} />
              生成计划
            </button>
            {feedback ? (
              <span className={`text-sm font-bold ${saved ? "text-mint" : "text-coral"}`}>{feedback}</span>
            ) : null}
          </div>
        </form>

        <aside className="rounded-lg bg-ink p-5 text-white shadow-soft">
          <p className="text-xs font-black uppercase tracking-[0.18em] text-teal-200">Plan Preview</p>
          <h2 className="mt-2 text-2xl font-black">每日目标</h2>
          <div className="mt-5 grid grid-cols-2 gap-3">
            <PreviewMetric label="热量" value={`${preview.calories} kcal`} />
            <PreviewMetric label="蛋白质" value={`${preview.protein} g`} />
            <PreviewMetric label="碳水" value={`${preview.carbs} g`} />
            <PreviewMetric label="脂肪" value={`${preview.fat} g`} />
            <PreviewMetric label="水分" value={`${preview.water} ml`} />
            <PreviewMetric label="钠上限" value={`${preview.sodium} mg`} />
          </div>
          <div className="mt-5 rounded-lg bg-white/10 p-4 text-sm leading-6 text-slate-200">
            {isPlanGenerated
              ? `${requiresGoalFields(profile.fatLossMethod) ? `目标体重 ${profile.goalWeight} kg，` : ""}每周训练 ${profile.exerciseDays} 次。当前方式：${getFatLossMethodLabel(profile.fatLossMethod)}。`
              : draftComplete
                ? "信息已填写。点击生成计划后，每日目标会从 0 更新，并同步到仪表盘和每日计划。"
                : "请先填写基础数据。未生成计划前，每日目标保持为 0，不会同步到仪表盘。"}
          </div>
        </aside>
      </div>
    </section>
  );
}

function NumberField({
  label,
  value,
  onChange,
  min = 1,
  max = 260
}: {
  label: string;
  value: NumericProfileValue;
  onChange: (value: NumericProfileValue) => void;
  min?: number;
  max?: number;
}) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-black text-ink">{label}</span>
      <input
        type="number"
        min={min}
        max={max}
        value={value}
        onChange={(event) => onChange(event.target.value === "" ? "" : Number(event.target.value))}
        placeholder="请填写"
        className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-3 text-sm font-semibold text-ink"
      />
    </label>
  );
}

function SelectField({
  label,
  value,
  options,
  onChange
}: {
  label: string;
  value: string;
  options: Array<{ label: string; value: string }>;
  onChange: (value: string) => void;
}) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-black text-ink">{label}</span>
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-3 text-sm font-semibold text-ink"
      >
        <option value="" disabled>
          请选择
        </option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}

function PreviewMetric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg bg-white/10 p-3">
      <div className="text-xs font-bold text-teal-100">{label}</div>
      <div className="mt-1 font-black text-white">{value}</div>
    </div>
  );
}
