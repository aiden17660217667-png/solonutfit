import { Apple, Beef, BookOpenCheck, Fish, ImageOff, Leaf, Search, Sparkles, Wheat } from "lucide-react";
import { useMemo, useState, type ElementType } from "react";
import PageHeader from "@/components/ui/PageHeader";
import { useAppData } from "@/app/AppProvider";
import {
  categoryMeta,
  getMethodMatchedDishes,
  getMethodMatchedIngredients,
  ingredients,
  recommendedDishes,
  type IngredientCategory,
  type IngredientProfile,
  type RecommendedDish
} from "@/data/mock/ingredientLibrary";
import { getFatLossMethodLabel } from "@/lib/nutrition/nutrition";

const categoryIcons: Record<IngredientCategory, ElementType> = {
  protein: Beef,
  carb: Wheat,
  fat: Sparkles,
  vegetable: Leaf,
  fruit: Apple,
  micronutrient: BookOpenCheck
};

const categories: Array<IngredientCategory | "all"> = ["all", "protein", "carb", "fat", "vegetable", "fruit", "micronutrient"];

export default function IngredientLibraryPage() {
  const { profile } = useAppData();
  const [activeTab, setActiveTab] = useState<"ingredients" | "dishes">("ingredients");
  const [activeCategory, setActiveCategory] = useState<IngredientCategory | "all">("all");
  const [search, setSearch] = useState("");
  const methodLabel = profile.fatLossMethod ? getFatLossMethodLabel(profile.fatLossMethod) : "全部饮食方式";
  const methodIngredients = getMethodMatchedIngredients(profile.fatLossMethod);
  const methodDishes = getMethodMatchedDishes(profile.fatLossMethod);
  const searchText = search.trim().toLowerCase();

  const filteredIngredients = useMemo(() => {
    return methodIngredients.filter((ingredient) => {
      const categoryMatched = activeCategory === "all" || ingredient.category === activeCategory;
      const keywordMatched =
        !searchText ||
        [ingredient.name, ingredient.englishName, ingredient.sportsValue, ingredient.keyNutrients.join(" "), ingredient.highlights.join(" ")]
          .join(" ")
          .toLowerCase()
          .includes(searchText);
      return categoryMatched && keywordMatched;
    });
  }, [activeCategory, methodIngredients, searchText]);

  const filteredDishes = useMemo(() => {
    return methodDishes.filter((dish) => {
      if (!searchText) return true;
      return [dish.name, dish.reason, dish.ingredients.join(" "), dish.tags.join(" ")]
        .join(" ")
        .toLowerCase()
        .includes(searchText);
    });
  }, [methodDishes, searchText]);

  return (
    <section>
      <PageHeader
        eyebrow="Food Library"
        title="运动营养食材库"
        description="按饮食方式筛选食材和推荐菜品，重点解释运动营养价值、关键营养素、搭配方式和注意事项。"
      />

      <div className="rounded-lg bg-ink p-5 text-white shadow-soft">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-xs font-black uppercase tracking-[0.18em] text-teal-200">Current Method</p>
            <h2 className="mt-2 text-2xl font-black">{methodLabel}</h2>
            <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-200">
              {profile.fatLossMethod
                ? "下方内容已经按你在资料页选择的饮食方式筛选。未命中的食材并不代表不能吃，只是优先级低于当前目标。"
                : "你还没有在资料页选择饮食方式，所以这里先展示完整食材库。选择饮食方式并生成计划后会自动收窄。"}
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <SummaryTile label="匹配食材" value={`${methodIngredients.length} 个`} />
            <SummaryTile label="推荐菜品" value={`${methodDishes.length} 道`} />
            <SummaryTile label="分类维度" value={`${categories.length - 1} 类`} />
          </div>
        </div>
      </div>

      <div className="mt-5 grid gap-4 lg:grid-cols-[0.85fr_1.15fr]">
        <div className="rounded-lg bg-white p-4 shadow-soft ring-1 ring-slate-100">
          <div className="mb-3 flex items-center gap-2">
            <Search className="text-aqua" size={20} />
            <h2 className="text-lg font-black text-ink">筛选</h2>
          </div>
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="搜索：牛肉、Omega-3、花青素、肌酸..."
            className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-3 text-sm font-semibold text-ink"
          />

          <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-2">
            {categories.map((category) => {
              const isActive = activeCategory === category;
              const label = category === "all" ? "全部分类" : categoryMeta[category].label;
              const Icon = category === "all" ? Fish : categoryIcons[category];
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => setActiveCategory(category)}
                  className={`flex items-center gap-2 rounded-lg px-3 py-3 text-left text-sm font-black transition ${
                    isActive ? "bg-mint text-white shadow-soft" : "bg-slate-50 text-slate-600 hover:bg-slate-100 hover:text-ink"
                  }`}
                >
                  <Icon size={17} />
                  {label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="rounded-lg bg-white p-4 shadow-soft ring-1 ring-slate-100">
          <div className="mb-4 grid grid-cols-2 gap-2 rounded-lg bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => setActiveTab("ingredients")}
              className={`rounded-lg px-3 py-2 text-sm font-black transition ${activeTab === "ingredients" ? "bg-white text-ink shadow-soft" : "text-slate-500"}`}
            >
              食材
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("dishes")}
              className={`rounded-lg px-3 py-2 text-sm font-black transition ${activeTab === "dishes" ? "bg-white text-ink shadow-soft" : "text-slate-500"}`}
            >
              推荐菜品
            </button>
          </div>

          {activeTab === "ingredients" ? (
            <div>
              <h2 className="text-lg font-black text-ink">{activeCategory === "all" ? "全部食材" : categoryMeta[activeCategory].label}</h2>
              <p className="mt-1 text-sm leading-6 text-slate-500">
                {activeCategory === "all" ? "优先展示与当前饮食方式匹配的高价值食材。" : categoryMeta[activeCategory].description}
              </p>
            </div>
          ) : (
            <div>
              <h2 className="text-lg font-black text-ink">推荐菜品组合</h2>
              <p className="mt-1 text-sm leading-6 text-slate-500">这些菜品按当前饮食方式匹配，可直接作为早餐、午餐、晚餐或训练前后的模板。</p>
            </div>
          )}
        </div>
      </div>

      {activeTab === "ingredients" ? (
        <div className="mt-5 grid gap-4 lg:grid-cols-2">
          {filteredIngredients.map((ingredient) => (
            <IngredientCard key={ingredient.id} ingredient={ingredient} />
          ))}
        </div>
      ) : (
        <div className="mt-5 grid gap-4 lg:grid-cols-2">
          {filteredDishes.map((dish) => (
            <DishCard key={dish.id} dish={dish} />
          ))}
        </div>
      )}

      {(activeTab === "ingredients" ? filteredIngredients.length : filteredDishes.length) === 0 ? (
        <div className="mt-5 rounded-lg bg-white p-6 text-center text-sm font-bold text-slate-500 shadow-soft ring-1 ring-slate-100">
          没有找到匹配内容，换一个关键词或分类试试。
        </div>
      ) : null}

      <div className="mt-5 rounded-lg bg-white p-5 shadow-soft ring-1 ring-slate-100">
        <h2 className="text-lg font-black text-ink">资料依据</h2>
        <p className="mt-2 text-sm leading-6 text-slate-500">
          食材解释以运动营养共识和公共营养数据库为框架：蛋白质与训练适应参考 ISSN 蛋白和营养时机立场文件；肌酸相关解释参考 ISSN creatine position stand；Omega-3、镁等微量营养参考 NIH ODS；热量和宏量营养估算参考 USDA FoodData Central。页面内容用于饮食规划辅助，不替代医生或注册营养师诊疗建议。
        </p>
      </div>
    </section>
  );
}

function SummaryTile({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg bg-white/10 p-3">
      <div className="text-xs font-bold text-teal-100">{label}</div>
      <div className="mt-1 text-xl font-black text-white">{value}</div>
    </div>
  );
}

function IngredientCard({ ingredient }: { ingredient: IngredientProfile }) {
  const Icon = categoryIcons[ingredient.category];

  return (
    <article className="overflow-hidden rounded-lg bg-white shadow-soft ring-1 ring-slate-100">
      <div className="grid gap-0 sm:grid-cols-[0.45fr_1.55fr]">
        <div className="relative h-36 sm:h-44">
          <SafeFoodImage className="h-full w-full object-cover" src={ingredient.image} alt={ingredient.name} label={ingredient.name} />
          <div className="absolute left-3 top-3 inline-flex items-center gap-2 rounded-lg bg-white/90 px-3 py-1 text-xs font-black text-ink shadow-soft">
            <Icon size={15} />
            {categoryMeta[ingredient.category].label}
          </div>
        </div>

        <div className="p-4">
          <div>
            <p className="text-xs font-black uppercase tracking-[0.16em] text-aqua">{ingredient.englishName}</p>
            <h2 className="mt-1 text-xl font-black text-ink">{ingredient.name}</h2>
            <p className="mt-2 text-sm leading-6 text-slate-600">{ingredient.sportsValue}</p>
          </div>

          <div className="mt-4 grid gap-2 sm:grid-cols-3">
            <MiniMetric label="建议份量" value={ingredient.serving} />
            <MiniMetric label="热量" value={`${ingredient.calories} kcal`} />
            <MiniMetric label="宏量" value={ingredient.macros} />
          </div>

          <div className="mt-4">
            <h3 className="text-sm font-black text-ink">关键营养点</h3>
            <div className="mt-2 flex flex-wrap gap-2">
              {ingredient.keyNutrients.map((nutrient) => (
                <span key={nutrient} className="rounded-lg bg-aqua/10 px-2.5 py-1 text-xs font-bold text-aqua">
                  {nutrient}
                </span>
              ))}
            </div>
          </div>

          <div className="mt-4 grid gap-3 md:grid-cols-2">
            <InfoBlock title="为什么推荐" items={ingredient.highlights} />
            <div className="rounded-lg bg-slate-50 p-3 text-sm leading-6 text-slate-600">
              <div className="font-black text-ink">吃法与提醒</div>
              <p className="mt-1">{ingredient.timing}</p>
              <p className="mt-1">{ingredient.pairing}</p>
              <p className="mt-1 text-coral">{ingredient.caution}</p>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}

function DishCard({ dish }: { dish: RecommendedDish }) {
  return (
    <article className="overflow-hidden rounded-lg bg-white shadow-soft ring-1 ring-slate-100">
      <SafeFoodImage className="h-32 w-full object-cover sm:h-36" src={dish.image} alt={dish.name} label={dish.name} />
      <div className="p-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <span className="rounded-lg bg-mint/10 px-2.5 py-1 text-xs font-black text-mint">{dish.meal}</span>
            <h2 className="mt-2 text-xl font-black text-ink">{dish.name}</h2>
          </div>
          <div className="rounded-lg bg-ink px-3 py-2 text-sm font-black text-white">{dish.calories} kcal</div>
        </div>
        <p className="mt-3 text-sm leading-6 text-slate-600">{dish.reason}</p>

        <div className="mt-4 grid grid-cols-3 gap-2">
          <MiniMetric label="蛋白质" value={`${dish.protein} g`} />
          <MiniMetric label="碳水" value={`${dish.carbs} g`} />
          <MiniMetric label="脂肪" value={`${dish.fat} g`} />
        </div>

        <div className="mt-4">
          <div className="text-sm font-black text-ink">组成食材</div>
          <div className="mt-2 flex flex-wrap gap-2">
            {dish.ingredients.map((ingredient) => (
              <span key={ingredient} className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-600">
                {ingredient}
              </span>
            ))}
          </div>
        </div>

        <div className="mt-4 rounded-lg bg-slate-50 p-3 text-sm leading-6 text-slate-600">
          <span className="font-black text-ink">最佳时机：</span>
          {dish.bestTiming}
        </div>

        <div className="mt-3 flex flex-wrap gap-2">
          {dish.tags.map((tag) => (
            <span key={tag} className="rounded-lg bg-lemon/20 px-2.5 py-1 text-xs font-bold text-amber-700">
              {tag}
            </span>
          ))}
        </div>
      </div>
    </article>
  );
}

function MiniMetric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg bg-slate-50 p-3">
      <div className="text-xs font-bold text-slate-500">{label}</div>
      <div className="mt-1 text-sm font-black text-ink">{value}</div>
    </div>
  );
}

function InfoBlock({ title, items }: { title: string; items: string[] }) {
  return (
    <div className="rounded-lg bg-slate-50 p-3">
      <div className="text-sm font-black text-ink">{title}</div>
      <ul className="mt-2 space-y-1 text-sm leading-6 text-slate-600">
        {items.map((item) => (
          <li key={item}>• {item}</li>
        ))}
      </ul>
    </div>
  );
}

function SafeFoodImage({ src, alt, label, className }: { src: string; alt: string; label: string; className: string }) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`grid place-items-center bg-[linear-gradient(135deg,#0f766e,#10212a)] ${className}`}
      >
        <div className="px-4 text-center text-white">
          <ImageOff className="mx-auto mb-2 text-teal-100" size={24} />
          <div className="text-sm font-black">{label}</div>
          <div className="mt-1 text-xs font-semibold text-teal-100">本地食材视觉</div>
        </div>
      </div>
    );
  }

  return <img className={className} src={src} alt={alt} loading="lazy" onError={() => setFailed(true)} />;
}
