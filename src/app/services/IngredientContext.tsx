import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";

export interface ScannedItem {
    id: string;
    name: string;
    quantity: number;
    timestamp: number;
    category?: string;
    freshness?: number; // 0-10
    expiryDays?: number; // Days until expiry
    purchaseDate?: number; // timestamp
    expiryDate?: number; // timestamp
}

export interface WastedItem extends ScannedItem {
    wastedAt: number;
    wastedReason: string;
}

interface IngredientContextType {
    scannedItems: ScannedItem[];
    addItem: (item: Partial<ScannedItem>) => void;
    updateQuantity: (id: string, delta: number) => void;
    removeItem: (id: string) => void;
    clearAll: () => void;
    refreshItems: (items: ScannedItem[]) => void;
    addItems: (items: Record<string, number>) => void;
    updateItemDates: (id: string, purchaseDate: number, expiryDate: number) => void;
    wastedItems: WastedItem[];
    markAsWasted: (id: string, reason?: string) => void;
    clearWasted: () => void;
}

const IngredientContext = createContext<IngredientContextType | undefined>(undefined);

export function IngredientProvider({ children }: { children: ReactNode }) {
    const [scannedItems, setScannedItems] = useState<ScannedItem[]>([]);
    const [wastedItems, setWastedItems] = useState<WastedItem[]>([]);

    // Load from localStorage on mount
    useEffect(() => {
        const saved = localStorage.getItem("scannedIngredients");
        if (saved) {
            try { setScannedItems(JSON.parse(saved)); } catch (e) { console.error("Failed to load saved items", e); }
        }
        const savedWasted = localStorage.getItem("wastedItems");
        if (savedWasted) {
            try { setWastedItems(JSON.parse(savedWasted)); } catch (e) { console.error("Failed to load wasted items", e); }
        }
    }, []);

    // Sync to localStorage
    useEffect(() => {
        localStorage.setItem("scannedIngredients", JSON.stringify(scannedItems));
    }, [scannedItems]);

    useEffect(() => {
        localStorage.setItem("wastedItems", JSON.stringify(wastedItems));
    }, [wastedItems]);

    // Auto mark as wasted if expired
    useEffect(() => {
        const interval = setInterval(() => {
            const now = Date.now();
            setScannedItems(prev => {
                const updated = prev.filter(item => {
                    if (item.expiryDate && item.expiryDate < now) {
                        setWastedItems(w => [...w, { ...item, wastedAt: now, wastedReason: "已過期 (自動標記)" }]);
                        return false;
                    }
                    return true;
                });
                return prev.length === updated.length ? prev : updated;
            });
        }, 1000 * 60); // check every minute
        return () => clearInterval(interval);
    }, []);
    useEffect(() => {
        localStorage.setItem("scannedIngredients", JSON.stringify(scannedItems));
    }, [scannedItems]);



    const addItem = (item: Partial<ScannedItem>) => {
        setScannedItems(prev => {
            const existing = prev.find(i => i.name.toLowerCase() === item.name?.toLowerCase());
            if (existing) {
                return prev.map(i =>
                    i.id === existing.id
                        ? { ...i, quantity: i.quantity + (item.quantity || 1), timestamp: Date.now() }
                        : i
                );
            }
            return [...prev, {
                id: Date.now().toString(),
                name: item.name || "Unknown",
                quantity: item.quantity || 1,
                timestamp: Date.now(),
                purchaseDate: Date.now(),
                expiryDate: Date.now() + 7 * 24 * 60 * 60 * 1000, // 預設7天過期
                ...item
            }];
        });
    };

    const addItems = (items: Record<string, number>) => {
        setScannedItems(prev => {
            const next = [...prev];
            Object.entries(items).forEach(([name, quantity]) => {
                const existingIndex = next.findIndex(i => i.name.toLowerCase() === name.toLowerCase());
                if (existingIndex > -1) {
                    next[existingIndex] = {
                        ...next[existingIndex],
                        quantity: next[existingIndex].quantity + quantity,
                        timestamp: Date.now()
                    };
                } else {
                    next.push({
                        id: (Date.now() + Math.random()).toString(),
                        name,
                        quantity,
                        timestamp: Date.now(),
                        purchaseDate: Date.now(),
                        expiryDate: Date.now() + 7 * 24 * 60 * 60 * 1000,
                    });
                }
            });
            return next;
        });
    };

    const updateQuantity = (id: string, delta: number) => {
        setScannedItems(prev =>
            prev.map(item =>
                item.id === id
                    ? { ...item, quantity: Math.max(0, item.quantity + delta) }
                    : item
            ).filter(item => item.quantity > 0)
        );
    };

    const removeItem = (id: string) => {
        setScannedItems(prev => prev.filter(item => item.id !== id));
    };

    const clearAll = () => setScannedItems([]);

    const refreshItems = (items: ScannedItem[]) => setScannedItems(items);

    const markAsWasted = (id: string, reason: string = "手動標記腐爛/刪除") => {
        setScannedItems(prev => {
            const item = prev.find(i => i.id === id);
            if (item) {
                setWastedItems(w => [...w, { ...item, wastedAt: Date.now(), wastedReason: reason }]);
            }
            return prev.filter(i => i.id !== id);
        });
    };

    const clearWasted = () => setWastedItems([]);

    const updateItemDates = (id: string, purchaseDate: number, expiryDate: number) => {
        setScannedItems(prev => prev.map(item => item.id === id ? { ...item, purchaseDate, expiryDate } : item));
    };

    return (
        <IngredientContext.Provider value={{
            scannedItems, addItem, addItems, updateQuantity, removeItem, clearAll, refreshItems,
            updateItemDates, wastedItems, markAsWasted, clearWasted
        }}>
            {children}
        </IngredientContext.Provider>
    );
}

export function useIngredients() {
    const context = useContext(IngredientContext);
    if (context === undefined) {
        throw new Error("useIngredients must be used within an IngredientProvider");
    }
    return context;
}
