type NutritionSource = {
  title: string;
  url: string;
};

type MealAnalysisPayload = {
  meal?: string;
  items?: Array<{
    name?: string;
    amountText?: string;
    estimatedGrams?: number;
    estimatedMl?: number;
    calories?: number;
    protein?: number;
    carbs?: number;
    fat?: number;
    sodium?: number;
    water?: number;
  }>;
  nutrition?: {
    calories?: number;
    protein?: number;
    carbs?: number;
    fat?: number;
    sodium?: number;
    water?: number;
    fiber?: number;
    vitamins?: string[];
  };
  matchedFoods?: string[];
  evaluation?: string;
  score?: number;
  confidence?: number;
  assumptions?: string[];
  sources?: NutritionSource[];
};

export default async function handler(req: any, res: any) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed" });
  }

  const apiKey = process.env.DOUBAO_API_KEY || process.env.ARK_API_KEY;
  if (!apiKey) {
    return res.status(503).json({ error: "Doubao API key is not configured" });
  }

  const text = typeof req.body?.text === "string" ? req.body.text.trim() : "";
  if (!text) return res.status(400).json({ error: "Missing meal text" });

  const endpoint = process.env.DOUBAO_BASE_URL || "https://ark.cn-beijing.volces.com/api/v3/chat/completions";
  const model = process.env.DOUBAO_MODEL || process.env.ARK_MODEL || "doubao-seed-1-6-250615";
  const targets = req.body?.targets ?? {};

  const systemPrompt = [
    "你是面向中国用户的运动营养饮食记录解析器，任务是把中文自然语言饮食描述转换为结构化营养记录。",
    "必须精准理解用量：100g、200g、250ml、500ml 等是重量或体积，不是份数；固体优先按 g，液体优先按 ml。",
    "需要识别单位和生活化表达：g、kg、ml、L、毫升、升、个、颗、只、片、根、碗、半碗、杯、勺、份、块、串、拳头、掌心、少许、一口、半个、一大碗、一小碗。",
    "品牌餐品、连锁餐厅和包装食品要按中国常见售卖规格估算；如果没有明确克重或官方营养数据，必须在 assumptions 中说明可能有偏差。",
    "示例：一个200g的肉包=肉包 200g，不是 200 个肉包；一杯250ml豆浆=豆浆 250ml；100g卤牛肉=卤牛肉 100g。",
    "示例：15块肯德基热辣香骨鸡=15块单品，不要默认一份等于5块；如果不知道单块克重，按单块估算并说明。",
    "营养值必须是整餐总量，单位：kcal、g、mg、ml。",
    "输出只能是 JSON，不要使用 Markdown，不要添加解释性前后缀。",
    "JSON 字段必须包含：meal, items, nutrition, matchedFoods, evaluation, score, confidence, assumptions, sources。",
    "meal 只能是 早餐、午餐、晚餐、加餐。",
    "items 每项包含：name, amountText, estimatedGrams, estimatedMl, calories, protein, carbs, fat, sodium, water。",
    "nutrition 包含：calories, protein, carbs, fat, sodium, water, fiber, vitamins。",
    "score 为 0-100，confidence 为 0-1。sources 如无可靠网页来源则返回空数组。",
    "安全边界：单次饮食热量通常不应超过 6000 kcal；如果用户表达明显夸张也要合理封顶并说明假设。",
    `每日目标参考：${JSON.stringify(targets)}`
  ].join("\n");

  try {
    const aiResponse = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model,
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: text }
        ],
        temperature: 0.2,
        response_format: { type: "json_object" }
      })
    });

    const payload = await aiResponse.json();
    if (!aiResponse.ok) {
      return res.status(aiResponse.status).json({ error: payload?.error?.message || "Doubao request failed" });
    }

    const outputText = extractChatContent(payload);
    if (!outputText) return res.status(502).json({ error: "Model returned empty output" });

    const parsed = JSON.parse(extractJsonObject(outputText)) as MealAnalysisPayload;
    return res.status(200).json(normalizeAnalysis(parsed));
  } catch (error) {
    return res.status(500).json({ error: error instanceof Error ? error.message : "Unknown Doubao analysis error" });
  }
}

function extractChatContent(payload: any): string {
  const content = payload?.choices?.[0]?.message?.content;
  if (typeof content === "string") return content.trim();
  if (Array.isArray(content)) {
    return content
      .map((part) => (typeof part?.text === "string" ? part.text : ""))
      .join("")
      .trim();
  }
  return "";
}

function extractJsonObject(text: string) {
  const trimmed = text.trim();
  if (trimmed.startsWith("{") && trimmed.endsWith("}")) return trimmed;

  const start = trimmed.indexOf("{");
  const end = trimmed.lastIndexOf("}");
  if (start >= 0 && end > start) return trimmed.slice(start, end + 1);
  throw new Error("Model did not return JSON");
}

function normalizeAnalysis(payload: MealAnalysisPayload) {
  const nutrition = payload.nutrition ?? {};
  const items = Array.isArray(payload.items) ? payload.items : [];

  return {
    meal: normalizeMeal(payload.meal),
    items: items.slice(0, 12).map((item) => ({
      name: String(item.name || "未识别食物"),
      amountText: String(item.amountText || "估算份量"),
      estimatedGrams: roundOne(clampNumber(item.estimatedGrams, 0, 5000)),
      estimatedMl: roundOne(clampNumber(item.estimatedMl, 0, 5000)),
      calories: Math.round(clampNumber(item.calories, 0, 6000)),
      protein: roundOne(clampNumber(item.protein, 0, 400)),
      carbs: roundOne(clampNumber(item.carbs, 0, 900)),
      fat: roundOne(clampNumber(item.fat, 0, 400)),
      sodium: Math.round(clampNumber(item.sodium, 0, 12000)),
      water: Math.round(clampNumber(item.water, 0, 5000))
    })),
    nutrition: {
      calories: Math.round(clampNumber(nutrition.calories, 0, 6000)),
      protein: roundOne(clampNumber(nutrition.protein, 0, 400)),
      carbs: roundOne(clampNumber(nutrition.carbs, 0, 900)),
      fat: roundOne(clampNumber(nutrition.fat, 0, 400)),
      sodium: Math.round(clampNumber(nutrition.sodium, 0, 12000)),
      water: Math.round(clampNumber(nutrition.water, 0, 5000)),
      fiber: roundOne(clampNumber(nutrition.fiber, 0, 120)),
      vitamins: Array.isArray(nutrition.vitamins) ? nutrition.vitamins.slice(0, 8).map(String) : []
    },
    matchedFoods: Array.isArray(payload.matchedFoods) ? payload.matchedFoods.slice(0, 12).map(String) : [],
    evaluation: String(payload.evaluation || "已完成本餐营养估算。"),
    score: Math.round(clampNumber(payload.score, 0, 100)),
    confidence: roundOne(clampNumber(payload.confidence, 0, 1)),
    assumptions: Array.isArray(payload.assumptions) ? payload.assumptions.slice(0, 6).map(String) : [],
    sources: normalizeSources(payload.sources)
  };
}

function normalizeMeal(meal: unknown) {
  return meal === "早餐" || meal === "午餐" || meal === "晚餐" || meal === "加餐" ? meal : "加餐";
}

function normalizeSources(sources: unknown): NutritionSource[] {
  if (!Array.isArray(sources)) return [];
  const seen = new Set<string>();
  return sources
    .filter((source) => typeof source?.url === "string" && source.url && !seen.has(source.url) && seen.add(source.url))
    .slice(0, 6)
    .map((source) => ({ title: String(source.title || source.url), url: source.url }));
}

function clampNumber(value: unknown, min: number, max: number) {
  const number = Number(value);
  if (!Number.isFinite(number)) return min;
  return Math.min(max, Math.max(min, number));
}

function roundOne(value: number) {
  return Math.round(value * 10) / 10;
}
