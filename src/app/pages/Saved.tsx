import { useNavigate } from "react-router";
import { BookOpen, Sparkles, Trash2, Clock, ChefHat } from "lucide-react";
import { PageHeader } from "../components/PageHeader";
import { useIngredients } from "../services/IngredientContext";

export function Saved() {
  const navigate = useNavigate();
  const { savedRecipes, removeSavedRecipe } = useIngredients();

  const difficultyLabel: Record<string, string> = {
    easy: "簡單", medium: "中等", hard: "困難",
  };

  return (
    <div className="pb-24">
      <PageHeader showBackButton title="已儲存食譜" />

      {savedRecipes.length === 0 ? (
        <div className="flex flex-col items-center justify-center px-8 py-24 text-center">
          <div className="relative mb-10 group">
            <div className="absolute inset-0 bg-[#00ff88]/10 rounded-full blur-3xl group-hover:bg-[#00ff88]/20 transition-all duration-700" />
            <div className="relative w-28 h-28 bg-white/5 rounded-[2.5rem] border border-white/10 flex items-center justify-center shadow-2xl overflow-hidden">
              <BookOpen size={48} className="text-[#00ff88]/20 group-hover:scale-110 transition-transform duration-500" strokeWidth={1} />
            </div>
          </div>
          <h2 className="text-sm font-black text-white uppercase tracking-widest mb-4 opacity-50">尚無存檔食譜</h2>
          <p className="text-gray-500 text-[9px] font-bold uppercase tracking-widest leading-loose mb-10 max-w-[200px]">
            完成食譜頁面後<br />點擊「完成並存檔」即可保存
          </p>
          <button
            onClick={() => navigate("/")}
            className="group flex items-center gap-3 bg-[#00ff88] text-[#0f2e24] px-10 py-5 rounded-2xl font-black uppercase tracking-widest text-[10px] shadow-[0_15px_30px_rgba(0,255,136,0.3)] active:scale-95 transition-all"
          >
            <Sparkles size={16} className="group-hover:rotate-12 transition-transform" strokeWidth={3} />
            <span>開始掃描</span>
          </button>
        </div>
      ) : (
        <div className="px-6 py-6 space-y-4">
          <h2 className="text-[11px] font-black text-white/30 uppercase tracking-[0.2em] mb-6 px-1 flex items-center gap-2">
            <div className="w-1 h-1 rounded-full bg-[#00ff88]" />
            存檔記錄 ({savedRecipes.length})
          </h2>
          {savedRecipes.map(recipe => (
            <div
              key={recipe.id}
              className="bg-[#1a4d3d]/30 rounded-[2rem] overflow-hidden border border-white/5 hover:border-[#00ff88]/20 transition-all group shadow-xl"
            >
              {/* 封面圖 */}
              <div className="relative h-36 overflow-hidden">
                <img
                  src={recipe.image}
                  alt={recipe.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0f2e24] to-transparent" />
                <div className="absolute bottom-3 left-4 right-4">
                  <h3 className="font-black text-white text-sm tracking-tight truncate">{recipe.name}</h3>
                </div>
                {/* 刪除按鈕 */}
                <button
                  onClick={() => removeSavedRecipe(recipe.id)}
                  className="absolute top-3 right-3 w-8 h-8 bg-[#0f2e24]/80 backdrop-blur-sm rounded-full flex items-center justify-center hover:bg-red-500 text-red-400 hover:text-white transition-all border border-white/10"
                >
                  <Trash2 size={14} strokeWidth={2.5} />
                </button>
              </div>

              {/* 詳細資訊 */}
              <div className="px-4 py-3 flex items-center gap-4">
                <span className="flex items-center gap-1.5 text-[9px] font-black text-gray-400 uppercase tracking-widest">
                  <Clock size={10} className="text-[#00ff88]" />
                  {recipe.time}
                </span>
                <span className="flex items-center gap-1.5 text-[9px] font-black text-gray-400 uppercase tracking-widest">
                  <ChefHat size={10} className="text-[#00ff88]" />
                  {difficultyLabel[recipe.difficulty] || recipe.difficulty}
                </span>
                <button
                  onClick={() => navigate(`/recipe/${recipe.id}`)}
                  className="ml-auto text-[9px] font-black text-[#00ff88] uppercase tracking-widest hover:underline"
                >
                  查看食譜 →
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
