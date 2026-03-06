import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";

export interface ScannedItem {
    id: string;
    name: string;
    quantity: number;
    timestamp: number;
    category?: string;
    freshness?: number; // 0-10
    expiryDays?: number; // Days until expiry
}

export interface SavedRecipe {
    id: string;
    name: string;
    image: string;
    time: string;
    difficulty: string;
    category: string;
    description: string;
    requiredIngredients: string[];
    savedAt: number;
    steps?: string[];
    searchQuery?: string;
}

interface IngredientContextType {
    scannedItems: ScannedItem[];
    addItem: (item: Partial<ScannedItem>) => void;
    updateQuantity: (id: string, delta: number) => void;
    removeItem: (id: string) => void;
    clearAll: () => void;
    refreshItems: (items: ScannedItem[]) => void;
    addItems: (items: Record<string, number>) => void;
    // 已儲存食譜
    savedRecipes: SavedRecipe[];
    saveRecipe: (recipe: SavedRecipe) => void;
    removeSavedRecipe: (id: string) => void;
    isRecipeSaved: (id: string) => boolean;
}

const IngredientContext = createContext<IngredientContextType | undefined>(undefined);

export function IngredientProvider({ children }: { children: ReactNode }) {
    const [scannedItems, setScannedItems] = useState<ScannedItem[]>([]);
    const [savedRecipes, setSavedRecipes] = useState<SavedRecipe[]>([]);

    // Load from localStorage on mount
    useEffect(() => {
        const saved = localStorage.getItem("scannedIngredients");
        if (saved) {
            try { setScannedItems(JSON.parse(saved)); } catch (e) { console.error("Failed to load saved items", e); }
        }
        const savedR = localStorage.getItem("savedRecipes");
        if (savedR) {
            try { setSavedRecipes(JSON.parse(savedR)); } catch (e) { console.error("Failed to load saved recipes", e); }
        }
    }, []);

    // Sync to localStorage
    useEffect(() => {
        localStorage.setItem("scannedIngredients", JSON.stringify(scannedItems));
    }, [scannedItems]);

    useEffect(() => {
        localStorage.setItem("savedRecipes", JSON.stringify(savedRecipes));
    }, [savedRecipes]);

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
                        timestamp: Date.now()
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

    const saveRecipe = (recipe: SavedRecipe) => {
        setSavedRecipes(prev => {
            if (prev.find(r => r.id === recipe.id)) return prev; // 避免重複
            return [{ ...recipe, savedAt: Date.now() }, ...prev];
        });
    };

    const removeSavedRecipe = (id: string) => {
        setSavedRecipes(prev => prev.filter(r => r.id !== id));
    };

    const isRecipeSaved = (id: string) => savedRecipes.some(r => r.id === id);

    return (
        <IngredientContext.Provider value={{
            scannedItems, addItem, addItems, updateQuantity, removeItem, clearAll, refreshItems,
            savedRecipes, saveRecipe, removeSavedRecipe, isRecipeSaved,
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
