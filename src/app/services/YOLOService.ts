/// <reference types="vite/client" />
export interface Detection {
    bbox: [number, number, number, number]; // [x1, y1, x2, y2]
    label: string;
    score: number;
}

// 翻譯對比表：將您的模型標籤翻譯成中文
const TRANSLATION_MAP: Record<string, string> = {
    "cabbage": "高麗菜",
    "rotten-cabbage": "腐爛的高麗菜",
    "tomato": "番茄",
    "egg": "蛋",
    "arroz": "米",
    "apple": "蘋果",
    "banana": "香蕉",
    "orange": "橘子",
    "carrot": "紅蘿蔔",
    "potato": "馬鈴薯",
    "onion": "洋蔥",
    "garlic": "大蒜",
    "broccoli": "花椰菜",
    "chicken": "雞肉",
    "beef": "牛肉",
    "pork": "豬肉",
    "fish": "魚",
    "shrimp": "蝦",
    "milk": "牛奶",
    "cheese": "起司",
    "butter": "奶油",
    "lemon": "檸檬",
    "mushroom": "蘑菇",
    "pepper": "辣椒",
    "cucumber": "黃瓜",
    "spinach": "菠菜",
    "corn": "玉米",
    "onion_rings": "洋蔥圈", // Example of adding more
};

// 最大圖像邊長（降低 API 費用 & 加快傳送速度）
const MAX_IMAGE_SIZE = 640;

export class YOLODetector {
    private canvas: HTMLCanvasElement;
    private ctx: CanvasRenderingContext2D;
    private apiKey = import.meta.env.VITE_ROBOFLOW_API_KEY;
    private modelId = import.meta.env.VITE_ROBOFLOW_MODEL_ID;

    constructor() {
        this.canvas = document.createElement("canvas");
        this.ctx = this.canvas.getContext("2d")!;
        const maskedKey = this.apiKey ? `${this.apiKey.substring(0, 4)}...${this.apiKey.substring(this.apiKey.length - 4)}` : "None";
        console.log("Detector initialized. API Key:", maskedKey, "Model ID:", this.modelId);
    }

    async loadModel() {
        // No local loading needed for Roboflow Cloud
    }

    async detect(video: HTMLVideoElement): Promise<Detection[]> {
        if (!this.apiKey) {
            console.error("Roboflow API Key is missing!");
            return [];
        }

        const origWidth = video.videoWidth;
        const origHeight = video.videoHeight;

        if (origWidth === 0 || origHeight === 0) return [];

        // 🔑 壓縮圖像：限制最大邊長為 640px，節省 API 費用
        const scale = Math.min(1, MAX_IMAGE_SIZE / Math.max(origWidth, origHeight));
        const width = Math.round(origWidth * scale);
        const height = Math.round(origHeight * scale);

        this.canvas.width = width;
        this.canvas.height = height;
        this.ctx.drawImage(video, 0, 0, width, height);

        // 降低 JPEG 品質至 0.5（原始 0.6）
        const base64Image = this.canvas.toDataURL("image/jpeg", 0.5).split(",")[1];

        try {
            const url = `https://detect.roboflow.com/${this.modelId}?api_key=${this.apiKey}`;
            const response = await fetch(url, {
                method: "POST",
                headers: { "Content-Type": "application/x-www-form-urlencoded" },
                body: base64Image,
            });

            if (!response.ok) {
                const errText = await response.text();
                console.error("Roboflow API error:", response.status, errText);
                return [];
            }

            const data = await response.json();
            // 隱藏原始回應日誌以保護數據，或只顯示預測結果
            if (data.predictions) {
                console.log(`Detected ${data.predictions.length} items.`);
            }

            if (!data.predictions || !Array.isArray(data.predictions)) {
                console.log("No predictions found in response.");
                return [];
            }

            return data.predictions.map((p: any) => {
                // Roboflow 回傳中心點 (x, y) 與寬高（像素）
                const x1 = (p.x - p.width / 2) / width;
                const y1 = (p.y - p.height / 2) / height;
                const x2 = (p.x + p.width / 2) / width;
                const y2 = (p.y + p.height / 2) / height;

                const rawLabel = p.class.toLowerCase();
                return {
                    bbox: [x1, y1, x2, y2] as [number, number, number, number],
                    label: TRANSLATION_MAP[rawLabel] || p.class,
                    score: p.confidence
                };
            });
        } catch (e) {
            console.error("Inference fetch error:", e);
            return [];
        }
    }
}

export const detector = new YOLODetector();
