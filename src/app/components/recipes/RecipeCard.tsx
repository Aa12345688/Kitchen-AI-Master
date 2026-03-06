import { Clock, TrendingUp, ChevronRight } from "lucide-react";

interface RecipeCardProps {
    recipe: any;
    onClick: () => void;
    getCategoryLabel: (cat: string) => string;
}

export function RecipeCard({ recipe, onClick, getCategoryLabel }: RecipeCardProps) {
    return (
        <div
            onClick={onClick}
            className="group relative h-[340px] rounded-[3rem] overflow-hidden bg-gradient-to-br from-[#184837] to-[#0a1f18] shadow-[0_20px_50px_rgba(0,0,0,0.5)] transition-all duration-500 cursor-pointer border border-white/10 hover:border-[#00ff88]/30 hover:scale-[1.02] hover:-translate-y-2"
        >
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_var(--tw-gradient-stops))] from-[#00ff88]/10 via-transparent to-transparent opacity-50 group-hover:opacity-100 transition-opacity duration-500" />

            <div className="absolute top-6 left-6 right-6 flex justify-between items-start">
                <div className="flex flex-col gap-2">
                    <div className="bg-[#00ff88] text-[#0f2e24] text-[9px] font-black px-4 py-1.5 rounded-full shadow-lg uppercase tracking-widest">
                        減少食物浪費
                    </div>
                    <div className="bg-white/10 backdrop-blur-md text-white border border-white/10 text-[8px] font-black px-3 py-1 rounded-full uppercase tracking-tighter">
                        {getCategoryLabel(recipe.category)}
                    </div>
                </div>

                <div className="bg-[#0f2e24]/80 backdrop-blur-md rounded-2xl p-2 border border-[#00ff88]/30 flex flex-col items-center min-w-[50px] shadow-2xl">
                    <span className="text-[12px] font-black text-[#00ff88]">{recipe.matchScore}%</span>
                    <span className="text-[7px] font-black text-white/40 uppercase tracking-tighter">匹配度</span>
                </div>
            </div>

            <div className="absolute bottom-6 left-6 right-6 p-2">
                <div className="flex items-center gap-2 mb-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-[#00ff88] animate-pulse" />
                    <span className="text-[9px] font-black text-[#00ff88]/80 uppercase tracking-widest">準備執行</span>
                </div>

                <h3 className="font-black text-xl text-white mb-3 uppercase tracking-tight group-hover:text-[#00ff88] transition-colors leading-tight">{recipe.name}</h3>

                <div className="flex items-center gap-6 mb-6 text-[10px] font-black text-white/50 uppercase tracking-widest">
                    <div className="flex items-center gap-2">
                        <Clock size={14} className="text-[#00ff88]" strokeWidth={3} />
                        <span>{recipe.time}</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <TrendingUp size={14} className="text-[#00ff88]" strokeWidth={3} />
                        <span>{recipe.difficulty}</span>
                    </div>
                </div>

                <div className="flex gap-3">
                    <button
                        onClick={(e) => {
                            e.stopPropagation();
                            window.open(`https://www.google.com/search?q=${encodeURIComponent(recipe.searchQuery || recipe.name)}`, '_blank');
                        }}
                        className="flex-shrink-0 bg-white/10 hover:bg-white/20 text-white w-14 rounded-2xl flex items-center justify-center transition-all border border-white/10 shadow-xl"
                    >
                        <TrendingUp size={18} strokeWidth={2.5} />
                    </button>
                    <button
                        className="w-full bg-[#00ff88] text-[#0f2e24] py-4 rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl active:scale-95 transition-all flex items-center justify-center gap-3"
                    >
                        <span>開始烹飪</span>
                        <ChevronRight size={16} strokeWidth={3} />
                    </button>
                </div>
            </div>
        </div>
    );
}
