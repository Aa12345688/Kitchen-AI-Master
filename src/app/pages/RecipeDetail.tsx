import { useNavigate, useParams, useLocation } from "react-router";
import { Share2, Clock, ChefHat, Users, Sparkles, BookmarkCheck, Bookmark, Search } from "lucide-react";
import { useState } from "react";
import { PageHeader } from "../components/PageHeader";
import { recipeDatabase } from "../data/recipes";
import { RecipeHero } from "../components/recipes/RecipeHero";
import { IngredientChecklist } from "../components/recipes/IngredientChecklist";
import { CookingProtocol } from "../components/recipes/CookingProtocol";
import { useIngredients } from "../services/IngredientContext";

export function RecipeDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { saveRecipe, removeSavedRecipe, isRecipeSaved } = useIngredients();

  // 嘗試從傳遞的狀態獲取生成的真實食譜，否則再從本地資料庫尋找
  let recipe = location.state?.recipe || recipeDatabase.find(r => r.id === id);

  if (!recipe) {
    return (
      <div className="pb-24">
        <PageHeader showBackButton title="未找到" />
        <div className="flex flex-col items-center justify-center py-20 px-8 text-center">
          <ChefHat size={64} className="text-white/10 mb-6" />
          <h2 className="text-lg font-black text-white uppercase tracking-widest mb-4">找不到相關食譜</h2>
          <button onClick={() => navigate("/recipes")} className="px-8 py-4 bg-[#00ff88] text-[#0f2e24] rounded-2xl font-black uppercase tracking-widest text-xs shadow-xl active:scale-95 transition-all">
            返回食譜列表
          </button>
        </div>
      </div>
    );
  }

  const allIngredients = [...recipe.requiredIngredients, ...(recipe.optionalIngredients || [])];
  const [checkedIngredients, setCheckedIngredients] = useState<boolean[]>(new Array(allIngredients.length).fill(false));
  const [saved, setSaved] = useState(isRecipeSaved(recipe.id));

  const toggleIngredient = (index: number) => {
    const newChecked = [...checkedIngredients];
    newChecked[index] = !newChecked[index];
    setCheckedIngredients(newChecked);
  };

  const steps = recipe.steps?.length
    ? recipe.steps.map((step: string, index: number) => ({
      title: `步驟 ${index + 1}`,
      description: step
    }))
    : [
      { title: "備料", description: `準備好所有食材：${recipe.requiredIngredients.slice(0, 3).join("、")} 等。` },
      { title: "烹調", description: "按照食譜順序依序加入食材，以中火翻炒或燉煮至熟透。" },
      { title: "完成", description: "試味道並調整鹹淡，盛盤後趁熱享用，剩餘可冷藏保存。" },
    ];

  const progress = Math.round((checkedIngredients.filter(Boolean).length / allIngredients.length) * 100);

  const handleSave = () => {
    if (saved) {
      removeSavedRecipe(recipe.id);
      setSaved(false);
    } else {
      saveRecipe({
        id: recipe.id,
        name: recipe.name,
        image: recipe.image || "",
        time: recipe.time,
        difficulty: recipe.difficulty,
        category: recipe.category,
        description: recipe.description || "",
        requiredIngredients: recipe.requiredIngredients,
        savedAt: Date.now(),
        steps: recipe.steps,
        searchQuery: recipe.searchQuery
      });
      setSaved(true);
    }
  };

  return (
    <div className="pb-32">
      <PageHeader
        showBackButton
        title="烹飪指南"
        rightAction={<button className="p-2.5 bg-white/5 rounded-2xl hover:bg-white/10 transition-all"><Share2 size={20} className="text-white" /></button>}
      />

      <RecipeHero image={recipe.image || ""} name={recipe.name} />

      <div className="px-6 py-8">
        <div className="grid grid-cols-3 gap-3 mb-10">
          {[
            { icon: Clock, label: "時間", value: recipe.time },
            { icon: ChefHat, label: "難度", value: recipe.difficulty === "easy" ? "簡單" : recipe.difficulty === "medium" ? "中等" : recipe.difficulty === "hard" ? "困難" : recipe.difficulty },
            { icon: Users, label: "份量", value: "2-3 人份" }
          ].map((stat, i) => (
            <div key={i} className="bg-white/5 rounded-2xl p-4 border border-white/5 text-center">
              <stat.icon className="w-4 h-4 mx-auto mb-2 text-[#00ff88]" />
              <div className="text-[8px] font-black text-white/40 uppercase tracking-widest mb-1">{stat.label}</div>
              <div className="text-xs font-black text-white">{stat.value}</div>
            </div>
          ))}
        </div>

        <IngredientChecklist
          ingredients={allIngredients}
          checkedItems={checkedIngredients}
          onToggle={toggleIngredient}
          progress={progress}
        />

        <CookingProtocol steps={steps} />

        {/* 存檔按鈕 */}
        <button
          onClick={handleSave}
          className={`w-full py-5 rounded-2xl font-black text-sm uppercase tracking-[0.2em] active:scale-95 transition-all flex items-center justify-center gap-3 shadow-xl mb-3 ${saved
            ? "bg-[#1a4d3d] text-[#00ff88] border-2 border-[#00ff88]/40"
            : "bg-[#00ff88] text-[#0f2e24] shadow-[0_10px_30px_rgba(0,255,136,0.3)]"
            }`}
        >
          {saved ? <BookmarkCheck size={20} strokeWidth={3} /> : <Bookmark size={20} strokeWidth={3} />}
          {saved ? "已存檔 ✓" : "完成並存檔"}
        </button>

        <button
          onClick={() => {
            window.open(`https://www.google.com/search?q=${encodeURIComponent(recipe.searchQuery || recipe.name)}`, '_blank');
          }}
          className="w-full py-5 rounded-2xl font-black text-sm uppercase tracking-[0.2em] bg-blue-500 text-white shadow-xl active:scale-95 transition-all flex items-center justify-center gap-3 mb-3"
        >
          <Search size={20} strokeWidth={3} />
          Google 搜尋此食譜
        </button>

        <button
          onClick={() => navigate("/saved")}
          className="w-full py-4 rounded-2xl font-black text-xs uppercase tracking-widest text-gray-500 hover:text-white transition-colors flex items-center justify-center gap-2"
        >
          <Sparkles size={16} />
          查看已儲存食譜
        </button>
      </div>
    </div>
  );
}