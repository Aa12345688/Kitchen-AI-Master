interface RecipeHeroProps {
    image: string;
    name: string;
}

export function RecipeHero({ image, name }: RecipeHeroProps) {
    return (
        <div className="relative h-64 overflow-hidden bg-gradient-to-br from-[#184837] to-[#0a1f18] border-b border-white/10">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_var(--tw-gradient-stops))] from-[#00ff88]/10 via-transparent to-transparent opacity-80" />

            <div className="absolute bottom-6 left-6 right-6 z-10">
                <div className="flex items-center gap-2 mb-3">
                    <div className="px-3 py-1 bg-[#00ff88] text-[#0f2e24] text-[9px] font-black rounded-full uppercase tracking-widest shadow-lg">
                        High Match
                    </div>
                </div>
                <h2 className="text-3xl font-black text-white uppercase tracking-tight leading-tight">
                    {name}
                </h2>
            </div>
        </div>
    );
}
