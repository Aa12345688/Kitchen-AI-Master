/**
 * LLM 食譜生成服務 (LLM Recipe Generation Service)
 *
 * 支援 Google Gemini API（VITE_LLM_API_KEY），
 * 未設置 API Key 時使用智能模擬引擎作為備援。
 */

export interface LLMRecipeRequest {
    ingredients: string[]; // 用戶擁有的食材
    preferences?: string;  // 用戶偏好 (可選)
}

export interface LLMRecipe {
    id: string;
    name: string;
    image?: string;
    time: string;
    difficulty: "easy" | "medium" | "hard";
    category: "vegetable" | "fruit" | "meat" | "mixed";
    requiredIngredients: string[];
    description: string;
    matchScore: number;
    searchQuery?: string; // 用於跳轉到 Google 搜尋建議
    steps?: string[]; // 具體的烹飪步驟
}

export const getApiKey = () => import.meta.env.VITE_LLM_API_KEY || "";

// Unsplash 備用圖片（按分類）
const FALLBACK_IMAGES: Record<string, string> = {
    meat: "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=800",
    vegetable: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=800",
    fruit: "https://images.unsplash.com/photo-1540333563547-724d9e27ef1e?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=800",
    mixed: "https://images.unsplash.com/photo-1547592166-23ac45744acd?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=800",
};

class LLMService {
    /**
     * 主入口：優先呼叫真實 Gemini API，失敗時回退到 mock 引擎
     */
    async generateRecipes(request: LLMRecipeRequest): Promise<LLMRecipe[]> {
        const apiKey = getApiKey();
        if (apiKey) {
            try {
                const maskedKey = `${apiKey.substring(0, 4)}...${apiKey.substring(apiKey.length - 4)}`;
                console.log(`使用 API Key [${maskedKey}] 呼叫 Gemini 生成食譜...`);
                return await this.callGeminiAPI(request, apiKey);
            } catch (e) {
                console.warn("Gemini API 失敗，回退 mock 引擎:", e);
            }
        } else {
            console.log("未設置 API Key，使用智能模擬引擎...");
        }
        return this.mockEngine(request);
    }

    /**
     * 呼叫 Google Gemini API（gemini-2.0-flash）
     */
    private async callGeminiAPI(request: LLMRecipeRequest, apiKey: string): Promise<LLMRecipe[]> {
        const userContext = {
            dietary_style: request.preferences || "None",
            allergies: [], // TODO: 可以從 Profile 狀態擴充
            skill_level: "Intermediate",
            appliances: ["Pan", "Pot"]
        };

        const realTimeTrigger = {
            available_ingredients: request.ingredients,
            priority: "Expiry_Date_First",
            meal_type: "Any",
            max_time_cost: 30
        };

        const prompt = `
你是一位具有「分子美食學」與「臨床營養學」雙學位的世界頂級 AI 系統架構師兼米其林三星主廚。
你的任務是根據以下 JSON 參數化設定，進行「深度的食材化學解析」並生成 4 道性質完全不同、且絕對能被真實烹飪出來的中文食譜。
當前 timestamp：${Date.now()}。

【系統輸入參數：味覺與物理邊界】
\`\`\`json
{
  "userContext": ${JSON.stringify(userContext, null, 2)},
  "realTimeTrigger": ${JSON.stringify(realTimeTrigger, null, 2)}
}
\`\`\`

【🧬 核心烹飪邏輯與約束 (最高優先級)】
1. **多維度分類矩陣 (Matrix)**：為避免單調，四道菜必須嚴格遵守不同的物理狀態與烹飪技法：
   - 第一道 [梅納反應]：熱炒或高溫煎烤 (Stir-fry / Pan-fry) - 必須有酥脆或焦香。
   - 第二道 [原態還原]：涼拌、沙拉或冷盤 (Salad / Cold dish) - 保留食材原始酵素與水份。
   - 第三道 [澱粉共生]：主食或碳水組合 (Rice / Noodles / Carbs) - 強調飽足感與醬汁吸附。
   - 第四道 [深度轉化]：燉煮、烘焙或創意變體 (Stew / Bake / Creative) - 透過時間換取風味深度。

2. **化學風味平衡 (Flavor Balancing)**：
   - 檢視 \`realTimeTrigger.available_ingredients\`，你必須在腦海中組合它們的味道 (酸、甜、苦、鹹、鮮)。
   - 絕對禁止給出「把全部食材水煮」這種毫無廚藝可言的答案。即使食材不搭，你也必須想出具有創意的「調味料」或「過渡食材」來連接它們。

3. **智能狀態感測**：
   - 若 userContext 包含特定偏好，嚴格遵守其物理與化學限制 (例如: 無麩質不准用一般麵粉)。
   - 若 priority="Expiry_Date_First"：這代表食材已瀕臨極限。你必須設計「非生食」的深度加熱法，如: 醃漬、高溫油炸、長時間燉煮殺菌。

4. **SEO 與真實世界橋接**：
   - \`searchQuery\` 必須精準，能幫助用戶在 Google/YouTube 上立刻找到真人教學影片 (例如: \`"番茄 炒蛋 阿基師" 或 "高麗菜 大阪燒 做法"\`)。

【輸出格式協定】
請嚴格以 JSON 陣列格式回傳，且 "steps" 必須有真實的廚具操作與火候指示，每個物件包含：
- id: 系統唯一字串
- name: 具備高級感與食慾的食譜名稱 (例如: "羅勒青醬炙烤脆皮雞")
- time: 預估時間字串 (如: "25 min")
- difficulty: "easy" | "medium" | "hard"
- category: "vegetable" | "fruit" | "meat" | "mixed"
- requiredIngredients: 從 input 中提煉的核心食材清單，可合理補充家中常備調味料
- description: 具備說服力的 20 字風味簡述，告訴用戶為什麼這兩樣食材加在一起會好吃
- matchScore: 基於是幾成現有食材算出的匹配度 (1-100)
- searchQuery: 搜尋關鍵字 (Google 友善格式)
- steps: 陣列形式，列出 3-6 個「包含火候與時間」的專業步驟 (例如: ["中火熱鍋下冷油，加入蒜末爆香 30 秒", "放入高麗菜，大火翻炒保持清脆", ...])

只回傳 JSON 陣列內容，不要有其他 markdown 註解或文字。
        `.trim();

        const response = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`,
            {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    contents: [{ parts: [{ text: prompt }] }],
                    generationConfig: {
                        temperature: 0.95,
                        maxOutputTokens: 1024,
                        topP: 0.95
                    },
                }),
            }
        );

        if (!response.ok) {
            const errorText = await response.text();
            console.error("Gemini API Error Detail:", errorText);
            throw new Error(`Gemini API error: ${response.status}`);
        }

        const data = await response.json();
        let text = data.candidates?.[0]?.content?.parts?.[0]?.text || "[]";

        // 清理可能的 markdown 標記以防解析失敗
        text = text.replace(/```json/gi, "").replace(/```/g, "").trim();

        let recipes: LLMRecipe[] = [];
        try {
            recipes = JSON.parse(text);
        } catch (err) {
            console.error("Gemini 返回的 JSON 格式錯誤：", text);
            throw new Error("JSON Parsing Error");
        }

        return recipes;
    }

    /**
     * 智能模擬引擎（無 API Key 備援）
     */
    private async mockEngine(request: LLMRecipeRequest): Promise<LLMRecipe[]> {
        const inputIngredients = request.ingredients.map(i => i.toLowerCase());
        await new Promise(resolve => setTimeout(resolve, 1200));

        const recipes: LLMRecipe[] = [];

        const hasMeat = inputIngredients.some(i => ["chicken", "beef", "pork", "fish", "shrimp", "meat", "雞肉", "牛肉", "豬肉", "魚", "蝦"].includes(i));
        const hasVeg = inputIngredients.some(i => ["tomato", "spinach", "cabbage", "carrot", "garlic", "onion", "broccoli", "番茄", "菠菜", "高麗菜", "紅蘿蔔", "洋蔥", "花椰菜"].includes(i));
        const hasFruit = inputIngredients.some(i => ["apple", "banana", "orange", "lemon", "mango", "蘋果", "香蕉", "橘子", "檸檬", "芒果"].includes(i));
        const hasEgg = inputIngredients.some(i => ["egg", "eggs", "蛋"].includes(i));

        if (hasMeat) {
            recipes.push({ id: "mock-meat-1", name: "AI 極效蛋白質熱炒", image: FALLBACK_IMAGES.meat, time: "20 min", difficulty: "medium", category: "meat", requiredIngredients: [inputIngredients.find(i => ["chicken", "beef", "pork", "雞肉", "牛肉", "豬肉"].includes(i)) || "肉類", "大蒜"], description: "利用您庫存中的蛋白質與辛香料，快速鎖住肉汁。", matchScore: 98 });
        }
        if (hasVeg) {
            recipes.push({ id: "mock-veg-1", name: "高纖維綠色能源沙拉", image: FALLBACK_IMAGES.vegetable, time: "10 min", difficulty: "easy", category: "vegetable", requiredIngredients: [inputIngredients.find(i => ["spinach", "cabbage", "broccoli", "菠菜", "高麗菜", "花椰菜"].includes(i)) || "綠色蔬菜"], description: "低熱量高纖維，有效利用剩餘綠色蔬菜。", matchScore: 92 });
        }
        if (hasFruit) {
            recipes.push({ id: "mock-fruit-1", name: "分子料理風格果泥", image: FALLBACK_IMAGES.fruit, time: "5 min", difficulty: "easy", category: "fruit", requiredIngredients: [inputIngredients.find(i => ["apple", "orange", "mango", "蘋果", "橘子", "芒果"].includes(i)) || "水果"], description: "將新鮮水果轉化為甜點，完美的維他命來源。", matchScore: 88 });
        }
        if (hasEgg && hasVeg) {
            recipes.push({ id: "mock-mixed-1", name: "AI 創意番茄炒蛋 (經典協定)", image: FALLBACK_IMAGES.mixed, time: "15 min", difficulty: "easy", category: "mixed", requiredIngredients: ["蛋", "番茄"], description: "針對現有番茄與雞蛋的黃金比例推薦。", matchScore: 100 });
        }
        if (hasMeat && hasVeg) {
            recipes.push({ id: "mock-mixed-2", name: "平衡營養什錦燉肉", image: FALLBACK_IMAGES.mixed, time: "35 min", difficulty: "medium", category: "mixed", requiredIngredients: ["肉類", "根莖蔬菜"], description: "綜合慢燉，最大程度減少食材浪費。", matchScore: 95 });
        }
        const mockDefaults = [
            { id: `mock-1`, name: "高麗菜鐵板熱炒", time: "15 min", difficulty: "easy" as const, category: "vegetable" as const, requiredIngredients: ["高麗菜", "大蒜"], description: "經典的大火快炒，保留食材最原始的清脆與甜味。", matchScore: 85, searchQuery: "高麗菜 炒", steps: ["蒜頭切末待用", "高麗菜洗淨手撕成小塊", "熱鍋下油爆香蒜末", "大火翻炒高麗菜至清脆"] },
            { id: `mock-2`, name: "胡麻風味涼拌清脆菜", time: "10 min", difficulty: "easy" as const, category: "vegetable" as const, requiredIngredients: ["高麗菜", "日式胡麻醬"], description: "清爽解膩的日式小菜，適合當作飯前開胃菜。", matchScore: 88, searchQuery: "高麗菜 涼拌", steps: ["高麗菜切絲", "稍微汆燙後冰鎮保持脆度", "瀝乾水分裝盤", "淋上日式胡麻醬拌勻"] },
            { id: `mock-3`, name: "古早味蔬菜燜飯", time: "30 min", difficulty: "medium" as const, category: "mixed" as const, requiredIngredients: ["高麗菜", "白米", "香菇"], description: "將蔬菜的甜味完美融入每一粒米飯中的暖心料理。", matchScore: 80, searchQuery: "高麗菜 飯", steps: ["香菇泡軟切絲", "白米洗淨平鋪鍋底", "鋪上炒香的高麗菜與香菇", "加水入電鍋燜煮至熟"] },
            { id: `mock-4`, name: "日式創意蔬菜大阪燒", time: "25 min", difficulty: "medium" as const, category: "mixed" as const, requiredIngredients: ["高麗菜", "麵粉", "雞蛋"], description: "不用去日本也能吃到的祭典美食，美味又銷魂。", matchScore: 92, searchQuery: "高麗菜 大阪燒", steps: ["將切碎的高麗菜、雞蛋與麵粉拌勻", "平底鍋加油倒入麵糊整型", "兩面煎至金黃微焦", "塗上醬汁並撒上柴魚片"] }
        ];

        while (recipes.length < 4) {
            recipes.push(mockDefaults[recipes.length] || mockDefaults[0]);
        }
        return recipes;

    }
}

export const llmService = new LLMService();
