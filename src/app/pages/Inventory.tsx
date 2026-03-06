import { useNavigate } from "react-router";
import { Search, Plus, Package, Calendar, Minus, X, Trash2, AlertTriangle, CalendarRange } from "lucide-react";
import { useState } from "react";
import { PageHeader } from "../components/PageHeader";
import { useIngredients } from "../services/IngredientContext";
import { InventoryStats } from "../components/inventory/InventoryStats";
import { AddEntryForm } from "../components/inventory/AddEntryForm";

const categories = ["全部", "蔬菜", "水果", "乳製品", "肉類", "五穀", "其他"];

export function Inventory() {
  const navigate = useNavigate();
  const { scannedItems, addItem, updateQuantity, removeItem, wastedItems, markAsWasted, clearWasted, updateItemDates } = useIngredients();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("全部");
  const [showAddForm, setShowAddForm] = useState(false);
  const [activeTab, setActiveTab] = useState<"inventory" | "wasted">("inventory");

  // Filter logic
  const filteredItems = scannedItems.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === "全部" || item.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const filteredWasted = wastedItems.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === "全部" || item.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const totalUnits = scannedItems.reduce((sum, item) => sum + item.quantity, 0);

  // Helper function to format input dates
  const formatDateForInput = (timestamp: number) => {
    const d = new Date(timestamp);
    const yr = d.getFullYear();
    const mo = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${yr}-${mo}-${day}`;
  };

  return (
    <div className="pb-24">
      <PageHeader
        showBackButton
        title={activeTab === "inventory" ? "食材庫存" : "腐爛統計"}
        rightAction={
          activeTab === "inventory" ? (
            <button
              onClick={() => setShowAddForm(!showAddForm)}
              className="p-1.5 bg-[#00ff88] rounded-xl shadow-[0_0_15px_rgba(0,255,136,0.3)] active:scale-90 transition-all"
            >
              <Plus size={20} className="text-[#0f2e24] stroke-[3]" />
            </button>
          ) : (
            <button onClick={clearWasted} className="p-1.5 bg-red-500 rounded-xl shadow-[0_0_15px_rgba(255,0,0,0.3)] active:scale-90 transition-all">
              <Trash2 size={20} className="text-white stroke-[3]" />
            </button>
          )
        }
      />

      <div className="bg-[#0f2e24] sticky top-[64px] z-20 pb-4">
        <div className="px-6 py-4">
          <div className="relative group">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-500 group-focus-within:text-[#00ff88] transition-colors" size={18} />
            <input
              type="text"
              placeholder="搜尋食材..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-12 pr-4 py-4 bg-white/5 border border-white/10 rounded-2xl focus:outline-none focus:border-[#00ff88] transition-all text-sm font-bold placeholder:text-gray-600 shadow-inner"
            />
          </div>
        </div>

        <div className="px-6 overflow-x-auto no-scrollbar">
          <div className="flex gap-2 min-w-max pb-2">
            {categories.map(c => (
              <button
                key={c}
                onClick={() => setSelectedCategory(c)}
                className={`px-5 py-2 rounded-xl text-[10px] font-black tracking-widest uppercase transition-all border ${selectedCategory === c
                  ? activeTab === "inventory" ? "bg-[#00ff88] text-[#0f2e24] border-[#00ff88]" : "bg-red-500 text-white border-red-500"
                  : "bg-white/5 text-gray-500 hover:text-white border-white/10"
                  }`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>

        <div className="px-6 flex gap-4 mt-2">
          <button
            onClick={() => setActiveTab("inventory")}
            className={`flex-1 py-3 rounded-2xl text-xs font-black tracking-widest uppercase transition-all ${activeTab === "inventory"
                ? "bg-[#00ff88]/20 text-[#00ff88] border border-[#00ff88]/50"
                : "bg-white/5 text-gray-400 border border-white/10"
              }`}
          >
            健康庫存 ({scannedItems.length})
          </button>
          <button
            onClick={() => setActiveTab("wasted")}
            className={`flex-1 py-3 rounded-2xl text-xs font-black tracking-widest uppercase transition-all ${activeTab === "wasted"
                ? "bg-red-500/20 text-red-500 border border-red-500/50"
                : "bg-white/5 text-gray-400 border border-white/10"
              }`}
          >
            腐爛/報廢 ({wastedItems.length})
          </button>
        </div>
      </div>

      {activeTab === "inventory" && (
        <InventoryStats
          totalItems={totalUnits}
          freshItems={scannedItems.length}
        />
      )}

      {showAddForm && activeTab === "inventory" && (
        <AddEntryForm
          onAdd={(item) => {
            addItem(item);
            setShowAddForm(false);
          }}
          onDismiss={() => setShowAddForm(false)}
          categories={categories}
        />
      )}

      <div className="px-6 py-4">
        {activeTab === "inventory" ? (
          <>
            <h3 className="font-black text-xs tracking-widest uppercase text-white/30 mb-4 px-2">存貨紀錄 ({filteredItems.length})</h3>

            {filteredItems.length === 0 ? (
              <div className="text-center py-20 bg-white/5 rounded-[3rem] border border-white/5">
                <Package size={48} className="mx-auto mb-4 text-[#00ff88]/10" />
                <h3 className="text-xs font-black text-white/20 uppercase tracking-widest">目前沒有庫存</h3>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredItems.map(item => (
                  <div key={item.id} className="bg-[#1a4d3d]/30 backdrop-blur-xl rounded-2xl p-4 border border-white/5 hover:border-[#00ff88]/20 transition-all flex flex-col gap-3">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-xl bg-[#0f2e24] border border-white/5 flex items-center justify-center flex-shrink-0">
                        <Package size={20} className="text-[#00ff88]" strokeWidth={2} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex justify-between items-start mb-1">
                          <h4 className="font-black text-white text-sm tracking-tight uppercase truncate">{item.name}</h4>
                          <span className="text-[10px] font-black uppercase tracking-widest text-[#00ff88] bg-[#00ff88]/10 px-2 py-0.5 rounded-md border border-[#00ff88]/20">{item.category || "其他"}</span>
                        </div>

                        {/* 手動調整日期 */}
                        <div className="flex flex-col gap-1.5 mt-2">
                          <label className="flex items-center gap-2 text-[10px] text-gray-400">
                            <Calendar size={12} /> 購買日：
                            <input
                              type="date"
                              value={formatDateForInput(item.purchaseDate || item.timestamp)}
                              onChange={(e) => updateItemDates(item.id, new Date(e.target.value).getTime(), item.expiryDate || Date.now())}
                              className="bg-transparent text-white/80 outline-none border-b border-white/20 text-xs w-[110px]"
                            />
                          </label>
                          <label className="flex items-center gap-2 text-[10px] text-gray-400">
                            <CalendarRange size={12} /> 到期日：
                            <input
                              type="date"
                              value={formatDateForInput(item.expiryDate || item.timestamp + 86400000 * 7)}
                              onChange={(e) => updateItemDates(item.id, item.purchaseDate || Date.now(), new Date(e.target.value).getTime())}
                              className="bg-transparent text-white/80 outline-none border-b border-[#00ff88]/30 text-xs w-[110px]"
                            />
                          </label>
                        </div>
                      </div>
                    </div>
                    {/* 操作區 */}
                    <div className="flex items-center justify-between border-t border-white/5 pt-3">
                      <button onClick={() => markAsWasted(item.id, "手動標記腐爛")} className="flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-500/10 text-red-500 text-[10px] font-bold hover:bg-red-500 hover:text-white transition-all">
                        <AlertTriangle size={12} /> 標記為腐爛
                      </button>

                      <div className="flex items-center gap-2">
                        <div className="flex items-center bg-[#0f2e24]/80 rounded-full p-1 border border-white/10">
                          <button onClick={() => updateQuantity(item.id, -1)} className="w-6 h-6 flex items-center justify-center hover:bg-[#00ff88] hover:text-[#0f2e24] rounded-full transition-all text-gray-500"><Minus size={10} strokeWidth={3} /></button>
                          <span className="w-6 text-center font-black text-white text-[10px]">{item.quantity}</span>
                          <button onClick={() => updateQuantity(item.id, 1)} className="w-6 h-6 flex items-center justify-center hover:bg-[#00ff88] hover:text-[#0f2e24] rounded-full transition-all text-gray-500"><Plus size={10} strokeWidth={3} /></button>
                        </div>
                        <button onClick={() => removeItem(item.id)} className="w-8 h-8 rounded-full bg-white/5 text-gray-400 hover:text-red-500 flex items-center justify-center hover:bg-red-500/10 transition-all"><X size={14} strokeWidth={3} /></button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        ) : (
          <>
            <h3 className="font-black text-xs tracking-widest uppercase text-red-400/80 mb-4 px-2 flex items-center justify-between">
              <span>報廢統計清單 ({filteredWasted.length})</span>
            </h3>

            {filteredWasted.length === 0 ? (
              <div className="text-center py-20 bg-white/5 rounded-[3rem] border border-white/5">
                <AlertTriangle size={48} className="mx-auto mb-4 text-green-500/20" />
                <h3 className="text-xs font-black text-white/20 uppercase tracking-widest">目前沒有腐爛報廢的食物，太棒了！</h3>
              </div>
            ) : (
              <div className="space-y-3">
                {filteredWasted.map(item => (
                  <div key={item.id} className="bg-red-950/30 backdrop-blur-xl rounded-2xl p-4 border border-red-500/20 flex flex-col gap-2">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-red-950/50 border border-red-500/20 flex items-center justify-center">
                          <Trash2 size={16} className="text-red-500" strokeWidth={2} />
                        </div>
                        <div>
                          <h4 className="font-black text-red-200 text-sm tracking-tight mb-0.5 uppercase line-through">{item.name}</h4>
                          <span className="text-[10px] text-red-400/60 font-bold">{item.wastedReason}</span>
                        </div>
                      </div>
                      <span className="text-xs font-black text-red-500/50 bg-red-500/10 px-2 py-1 rounded-lg">x {item.quantity}</span>
                    </div>
                    <div className="flex gap-4 text-[10px] text-gray-500 mt-1">
                      <span className="flex items-center gap-1"><Calendar size={10} /> 購買: {new Date(item.purchaseDate || item.timestamp).toLocaleDateString()}</span>
                      <span className="flex items-center gap-1 text-red-400/50"><AlertTriangle size={10} /> 報廢: {new Date(item.wastedAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
