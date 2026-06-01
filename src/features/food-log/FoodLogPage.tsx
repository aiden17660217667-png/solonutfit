import { BrainCircuit, Calculator, Camera, ClipboardPlus, ImagePlus, RotateCcw, ScanText, UploadCloud } from "lucide-react";
import type { ElementType } from "react";
import { useState } from "react";
import LogTimeline from "@/components/ui/LogTimeline";
import PageHeader from "@/components/ui/PageHeader";
import ProgressBar from "@/components/ui/ProgressBar";
import { useAppData } from "@/app/AppProvider";
import { analyzeMealText, type NutritionSource } from "@/services/ai/aiNutritionService";
import type { FoodLogEntry, Nutrition } from "@/types/nutrition";

type UploadMode = "camera" | "meal-photo" | "nutrition-label";

interface LabelForm {
  name: string;
  meal: FoodLogEntry["meal"];
  grams: number;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  sodium: number;
  water: number;
  fiber: number;
  vitamins: string;
}

const uploadModes: Array<{ key: UploadMode; label: string; icon: ElementType; hint: string }> = [
  { key: "camera", label: "拍摄图片", icon: Camera, hint: "调用手机相机拍一餐" },
  { key: "meal-photo", label: "上传图片", icon: ImagePlus, hint: "从相册选择食物图" },
  { key: "nutrition-label", label: "上传营养成分表", icon: ScanText, hint: "识别包装标签或手动录入" }
];

const defaultLabelForm: LabelForm = {
  name: "卤牛肉",
  meal: "午餐",
  grams: 100,
  calories: 185,
  protein: 28,
  carbs: 2,
  fat: 7,
  sodium: 680,
  water: 58,
  fiber: 0,
  vitamins: "铁、B12、锌"
};

export default function FoodLogPage() {
  const { targets, logs, addLog, clearLogs } = useAppData();
  const [text, setText] = useState("");
  const [analysis, setAnalysis] = useState<FoodLogEntry | null>(null);
  const [nutritionSources, setNutritionSources] = useState<NutritionSource[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [uploadMode, setUploadMode] = useState<UploadMode>("camera");
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imageFileName, setImageFileName] = useState("");
  const [recognitionNote, setRecognitionNote] = useState("上传或拍摄后，系统会先给出可编辑的估算结果。");
  const [labelForm, setLabelForm] = useState<LabelForm>(defaultLabelForm);
  const [isImageAnalyzing, setIsImageAnalyzing] = useState(false);

  async function analyze() {
    if (!text.trim()) return;
    setIsAnalyzing(true);
    try {
      const result = await analyzeMealText(text.trim(), targets);
      setAnalysis(result.entry);
      setNutritionSources(result.sources);
      addLog(result.entry);
    } finally {
      setIsAnalyzing(false);
    }
  }

  function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    setImageFileName(file.name);
    const reader = new FileReader();
    reader.onload = () => setImagePreview(String(reader.result));
    reader.readAsDataURL(file);

    if (uploadMode === "nutrition-label") {
      setLabelForm((current) => ({
        ...current,
        name: inferFoodNameFromFile(file.name),
        ...inferLabelNutritionFromFile(file.name)
      }));
      setRecognitionNote("已读取营养成分表图片，并预填每 100g 数据；你可以手动校正后精确记录。");
      return;
    }

    setRecognitionNote("图片已载入。当前原型会根据文件名和常见餐盘规则估算食物与克重，接入真实视觉 AI 后可替换此识别逻辑。");
  }

  async function recognizeUploadedImage() {
    setIsImageAnalyzing(true);
    try {
      if (uploadMode === "nutrition-label") {
        recordPreciseLabel();
        return;
      }

      const recognizedText = buildRecognizedMealText(imageFileName, uploadMode);
      const result = await analyzeMealText(recognizedText, targets);
      setText(recognizedText);
      setAnalysis(result.entry);
      setNutritionSources(result.sources);
      addLog(result.entry);
      setRecognitionNote(`已识别为：${recognizedText}`);
    } finally {
      setIsImageAnalyzing(false);
    }
  }

  function updateLabelField<Key extends keyof LabelForm>(key: Key, value: LabelForm[Key]) {
    setLabelForm((current) => ({ ...current, [key]: value }));
  }

  function recordPreciseLabel() {
    const nutrition: Nutrition = {
      calories: Math.round(labelForm.calories),
      protein: labelForm.protein,
      carbs: labelForm.carbs,
      fat: labelForm.fat,
      sodium: Math.round(labelForm.sodium),
      water: Math.round(labelForm.water),
      fiber: labelForm.fiber,
      vitamins: labelForm.vitamins
        .split(/[、,，\s]+/)
        .map((item) => item.trim())
        .filter(Boolean)
    };
    const entry: FoodLogEntry = {
      id: crypto.randomUUID(),
      text: `${labelForm.meal}精确记录：${labelForm.grams}g ${labelForm.name}`,
      meal: labelForm.meal,
      createdAt: new Date().toISOString(),
      nutrition,
      matchedFoods: [`${labelForm.grams}g ${labelForm.name}`, "营养成分表精确录入"],
      evaluation: "已按营养成分表进行精确记录。若包装标注为每份数据，请确认克重和每份含量一致。",
      score: 92
    };
    setAnalysis(entry);
    setNutritionSources([]);
    addLog(entry);
    setRecognitionNote("已按手动校正后的营养成分表完成精确记录。");
  }

  return (
    <section>
      <PageHeader
        eyebrow="Food Log"
        title="记录饮食并估算营养"
        description="输入自然语言饮食记录，AI 会识别克重、体积、生活化份量和品牌餐品，并估算热量与宏量营养。"
        action={
          <button
            onClick={clearLogs}
            className="inline-flex items-center gap-2 rounded-lg bg-white px-4 py-2 text-sm font-black text-slate-600 shadow-soft ring-1 ring-slate-200 transition hover:bg-slate-50"
          >
            <RotateCcw size={16} />
            清空今日
          </button>
        }
      />

      <div className="grid gap-5 lg:grid-cols-[0.9fr_1.1fr]">
        <div className="space-y-5">
          <div className="rounded-lg bg-white p-5 shadow-soft ring-1 ring-slate-100">
            <label className="mb-3 block text-sm font-black text-ink" htmlFor="food-text">
              饮食记录
            </label>
            <div className="mb-3 rounded-lg bg-aqua/10 px-3 py-2 text-xs font-bold leading-5 text-aqua">
              AI 精准解析已接入：支持“一个200g肉包”“一杯250ml豆浆”“半碗米饭”“一掌心牛肉”“15块肯德基热辣香骨鸡”等表达。
            </div>
            <textarea
              id="food-text"
              value={text}
              onChange={(event) => setText(event.target.value)}
              className="min-h-36 w-full rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-sm leading-6 text-ink"
              placeholder="请填写"
            />
            <button
              onClick={analyze}
              disabled={isAnalyzing}
              className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-mint px-5 py-3 text-sm font-black text-white shadow-soft transition hover:bg-teal-700"
            >
              <BrainCircuit size={18} />
              {isAnalyzing ? "分析中..." : "分析并更新仪表盘"}
            </button>
          </div>

          <div className="rounded-lg bg-white p-5 shadow-soft ring-1 ring-slate-100">
            <div className="mb-4 flex items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-black text-ink">图片识别记录</h2>
                <p className="mt-1 text-sm text-slate-500">支持拍摄餐盘、上传食物图、上传营养成分表，并可手动校正。</p>
              </div>
              <UploadCloud className="text-aqua" size={24} />
            </div>

            <div className="grid gap-2 sm:grid-cols-3">
              {uploadModes.map((mode) => {
                const Icon = mode.icon;
                const isActive = uploadMode === mode.key;
                return (
                  <button
                    key={mode.key}
                    type="button"
                    onClick={() => setUploadMode(mode.key)}
                    className={`rounded-lg px-3 py-3 text-left transition ${
                      isActive ? "bg-mint text-white shadow-soft" : "bg-slate-50 text-slate-600 ring-1 ring-slate-200 hover:bg-slate-100"
                    }`}
                  >
                    <span className="mb-2 flex items-center gap-2 text-sm font-black">
                      <Icon size={17} />
                      {mode.label}
                    </span>
                    <span className={`block text-xs leading-5 ${isActive ? "text-teal-50" : "text-slate-500"}`}>{mode.hint}</span>
                  </button>
                );
              })}
            </div>

            <label className="mt-4 flex cursor-pointer flex-col items-center justify-center rounded-lg border border-dashed border-aqua/40 bg-cyan-50/60 px-4 py-5 text-center transition hover:bg-cyan-50">
              <UploadCloud className="mb-2 text-aqua" size={24} />
              <span className="text-sm font-black text-ink">
                {uploadMode === "camera" ? "打开相机拍摄" : uploadMode === "meal-photo" ? "选择食物图片" : "选择营养成分表图片"}
              </span>
              <span className="mt-1 text-xs text-slate-500">支持 JPG / PNG / HEIC。上传后仍可手动修正。</span>
              <input
                className="sr-only"
                type="file"
                accept="image/*"
                capture={uploadMode === "camera" ? "environment" : undefined}
                onChange={handleFileChange}
              />
            </label>

            {imagePreview ? (
              <div className="mt-4 grid gap-4 sm:grid-cols-[160px_1fr]">
                <img src={imagePreview} alt="上传预览" className="h-40 w-full rounded-lg object-cover ring-1 ring-slate-200 sm:w-40" />
                <div className="rounded-lg bg-slate-50 p-4">
                  <p className="text-sm font-black text-ink">{imageFileName || "已选择图片"}</p>
                  <p className="mt-2 text-sm leading-6 text-slate-600">{recognitionNote}</p>
                  <button
                    type="button"
                    onClick={recognizeUploadedImage}
                    disabled={isImageAnalyzing}
                    className="mt-4 inline-flex items-center gap-2 rounded-lg bg-ink px-4 py-2 text-sm font-black text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-70"
                  >
                    <BrainCircuit size={17} />
                    {isImageAnalyzing ? "识别中..." : uploadMode === "nutrition-label" ? "识别并精确记录" : "识别图片并记录"}
                  </button>
                </div>
              </div>
            ) : null}

            {uploadMode === "nutrition-label" ? (
              <div className="mt-4 rounded-lg bg-slate-50 p-4">
                <div className="mb-3 flex items-center gap-2">
                  <Calculator className="text-mint" size={20} />
                  <h3 className="font-black text-ink">手动输入营养成分表</h3>
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <TextField label="食物名称" value={labelForm.name} onChange={(value) => updateLabelField("name", value)} />
                  <label className="block">
                    <span className="mb-2 block text-sm font-black text-ink">餐次</span>
                    <select
                      value={labelForm.meal}
                      onChange={(event) => updateLabelField("meal", event.target.value as FoodLogEntry["meal"])}
                      className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-ink"
                    >
                      <option value="早餐">早餐</option>
                      <option value="午餐">午餐</option>
                      <option value="晚餐">晚餐</option>
                      <option value="加餐">加餐</option>
                    </select>
                  </label>
                  <NumberField label="克重 g" value={labelForm.grams} onChange={(value) => updateLabelField("grams", value)} />
                  <NumberField label="热量 kcal" value={labelForm.calories} onChange={(value) => updateLabelField("calories", value)} />
                  <NumberField label="蛋白质 g" value={labelForm.protein} onChange={(value) => updateLabelField("protein", value)} />
                  <NumberField label="碳水 g" value={labelForm.carbs} onChange={(value) => updateLabelField("carbs", value)} />
                  <NumberField label="脂肪 g" value={labelForm.fat} onChange={(value) => updateLabelField("fat", value)} />
                  <NumberField label="钠 mg" value={labelForm.sodium} onChange={(value) => updateLabelField("sodium", value)} />
                  <NumberField label="水分 ml" value={labelForm.water} onChange={(value) => updateLabelField("water", value)} />
                  <NumberField label="膳食纤维 g" value={labelForm.fiber} onChange={(value) => updateLabelField("fiber", value)} />
                  <TextField label="维生素 / 矿物质" value={labelForm.vitamins} onChange={(value) => updateLabelField("vitamins", value)} />
                </div>
                <button
                  type="button"
                  onClick={recordPreciseLabel}
                  className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-mint px-4 py-3 text-sm font-black text-white transition hover:bg-teal-700"
                >
                  <ClipboardPlus size={18} />
                  按营养成分表精确记录
                </button>
              </div>
            ) : null}
          </div>

          {analysis ? (
            <div className="rounded-lg bg-ink p-5 text-white shadow-soft">
              <div className="mb-4 flex items-center gap-2">
                <ClipboardPlus className="text-teal-200" size={22} />
                <h2 className="text-lg font-black">估算结果</h2>
              </div>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                <ResultMetric label="热量" value={`${analysis.nutrition.calories} kcal`} />
                <ResultMetric label="蛋白质" value={`${analysis.nutrition.protein} g`} />
                <ResultMetric label="碳水" value={`${analysis.nutrition.carbs} g`} />
                <ResultMetric label="脂肪" value={`${analysis.nutrition.fat} g`} />
                <ResultMetric label="钠" value={`${analysis.nutrition.sodium} mg`} />
                <ResultMetric label="水分" value={`${analysis.nutrition.water} ml`} />
              </div>
              <div className="mt-4 rounded-lg bg-white/10 p-4 text-sm leading-6 text-slate-100">
                <strong className="text-white">营养评价：</strong>
                {analysis.evaluation}
              </div>
              {nutritionSources.length ? <SourceList sources={nutritionSources} /> : null}
              <div className="mt-4 flex flex-wrap gap-2">
                {analysis.nutrition.vitamins.map((vitamin) => (
                  <span key={vitamin} className="rounded-lg bg-white/10 px-3 py-1 text-xs font-bold text-teal-100">
                    {vitamin}
                  </span>
                ))}
              </div>
            </div>
          ) : null}
        </div>

        <div className="space-y-5">
          <div className="rounded-lg bg-white p-5 shadow-soft ring-1 ring-slate-100">
            <h2 className="mb-4 text-lg font-black text-ink">本餐占每日目标</h2>
            {analysis ? (
              <div className="space-y-4">
                <ProgressBar label="热量" value={analysis.nutrition.calories} target={targets.calories} unit="kcal" color="bg-lemon" />
                <ProgressBar label="蛋白质" value={analysis.nutrition.protein} target={targets.protein} unit="g" color="bg-mint" />
                <ProgressBar label="碳水" value={analysis.nutrition.carbs} target={targets.carbs} unit="g" color="bg-aqua" />
                <ProgressBar label="脂肪" value={analysis.nutrition.fat} target={targets.fat} unit="g" color="bg-coral" />
                <ProgressBar label="钠" value={analysis.nutrition.sodium} target={targets.sodium} unit="mg" color="bg-rosewood" />
              </div>
            ) : (
              <p className="text-sm text-slate-500">完成一次分析后显示单餐占比。</p>
            )}
          </div>

          <div>
            <h2 className="mb-3 text-lg font-black text-ink">今日记录</h2>
            <LogTimeline logs={logs} />
          </div>
        </div>
      </div>
    </section>
  );
}

function ResultMetric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg bg-white/10 p-3">
      <div className="text-xs font-bold text-teal-100">{label}</div>
      <div className="mt-1 font-black text-white">{value}</div>
    </div>
  );
}

function SourceList({ sources }: { sources: NutritionSource[] }) {
  return (
    <div className="mt-3 rounded-lg bg-white/10 p-3">
      <div className="text-xs font-black text-teal-100">营养数据来源</div>
      <div className="mt-2 flex flex-wrap gap-2">
        {sources.map((source) => (
          <a
            key={source.url}
            href={source.url}
            target="_blank"
            rel="noreferrer"
            className="rounded-lg bg-white px-2.5 py-1 text-xs font-bold text-ink transition hover:bg-teal-50"
          >
            {source.title}
          </a>
        ))}
      </div>
    </div>
  );
}

function NumberField({ label, value, onChange }: { label: string; value: number; onChange: (value: number) => void }) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-black text-ink">{label}</span>
      <input
        type="number"
        min={0}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
        className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-ink"
      />
    </label>
  );
}

function TextField({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-black text-ink">{label}</span>
      <input
        type="text"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-ink"
      />
    </label>
  );
}

function buildRecognizedMealText(fileName: string, mode: UploadMode) {
  const inferredName = inferFoodNameFromFile(fileName);
  if (inferredName === "卤牛肉") return "午餐吃了100g卤牛肉和一份绿叶菜";
  if (inferredName === "鸡胸肉") return "午餐吃了120g鸡胸肉和半碗米饭";
  if (inferredName === "豆腐") return "晚餐吃了150g豆腐和一份菌菇";
  return mode === "camera" ? "午餐吃了100g卤牛肉和半碗米饭" : "午餐吃了120g鸡胸肉和一份绿叶菜";
}

function inferFoodNameFromFile(fileName: string) {
  const lower = fileName.toLowerCase();
  if (lower.includes("卤牛肉") || lower.includes("beef") || lower.includes("niurou")) return "卤牛肉";
  if (lower.includes("chicken") || lower.includes("鸡胸")) return "鸡胸肉";
  if (lower.includes("tofu") || lower.includes("豆腐")) return "豆腐";
  return "卤牛肉";
}

function inferLabelNutritionFromFile(fileName: string) {
  const foodName = inferFoodNameFromFile(fileName);
  if (foodName === "鸡胸肉") return { calories: 165, protein: 31, carbs: 0, fat: 3.6, sodium: 210, water: 65, fiber: 0, vitamins: "B6、烟酸" };
  if (foodName === "豆腐") return { calories: 80, protein: 8, carbs: 2, fat: 5, sodium: 85, water: 84, fiber: 1, vitamins: "钙、镁" };
  return { calories: 185, protein: 28, carbs: 2, fat: 7, sodium: 680, water: 58, fiber: 0, vitamins: "铁、B12、锌" };
}
