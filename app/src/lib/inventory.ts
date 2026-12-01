export type MovementType = "in" | "out" | "adjustment";

export type Ingredient = {
  id: string;
  name: string;
  category: string;
  unit: string;
  minimum: number;
  openingStock: number;
  color: string;
  recipePerTray?: number | null;
};

export type Recipe = {
  id: string;
  name: string;
  panSize: string;
  quantities: Record<string, number>;
};

export type Movement = {
  id: string;
  ingredientId: string;
  type: MovementType;
  quantity: number;
  note: string;
  createdAt: string;
};

export type InventoryState = { ingredients: Ingredient[]; movements: Movement[]; recipes: Recipe[]; selectedRecipeId: string };

export const DEFAULT_RECIPES: Recipe[] = [
  {
    id: "brownies-panggang-fudgy",
    name: "Brownies panggang fudgy",
    panSize: "20 × 20 cm",
    quantities: { eggs: 2, sugar: 0.15, flour: 0.1, chocolate: 0.165, cocoa: 0.035, oil: 0.09 },
  },
  {
    id: "brownies-kukus-cokelat",
    name: "Brownies kukus cokelat",
    panSize: "20 × 20 cm",
    quantities: { eggs: 4, sugar: 0.1, flour: 0.08, chocolate: 0.075, cocoa: 0.01, baking: 2.5, margarine: 0.05, butter: 0.05 },
  },
];

const DAY = 86_400_000;

export const INITIAL_STATE: InventoryState = {
  ingredients: [
    { id: "eggs", name: "Telur ayam", category: "Bahan segar", unit: "butir", minimum: 30, openingStock: 0, color: "#e5b653", recipePerTray: 2 },
    { id: "sugar", name: "Gula pasir", category: "Bahan kering", unit: "kg", minimum: 2, openingStock: 2.5, color: "#8eaa8a", recipePerTray: 0.15 },
    { id: "flour", name: "Tepung terigu", category: "Bahan kering", unit: "kg", minimum: 2, openingStock: 3.7, color: "#c4956a", recipePerTray: 0.1 },
    { id: "chocolate", name: "Cokelat batang", category: "Bahan pokok", unit: "kg", minimum: 1.5, openingStock: 2, color: "#745347", recipePerTray: 0.165 },
    { id: "cocoa", name: "Cokelat bubuk", category: "Bahan pokok", unit: "kg", minimum: 0.5, openingStock: 1, color: "#9a7768", recipePerTray: 0.035 },
    { id: "oil", name: "Minyak goreng", category: "Bahan cair", unit: "liter", minimum: 1, openingStock: 1, color: "#d0a64d", recipePerTray: 0.09 },
    { id: "baking", name: "Baking powder", category: "Bahan tambahan", unit: "gram", minimum: 100, openingStock: 250, color: "#899bb0", recipePerTray: null },
    { id: "margarine", name: "Margarin", category: "Bahan pokok", unit: "kg", minimum: 0.5, openingStock: 0, color: "#d8b96c", recipePerTray: null },
    { id: "butter", name: "Mentega", category: "Bahan pokok", unit: "kg", minimum: 0.5, openingStock: 0, color: "#d2a858", recipePerTray: null },
  ],
  movements: [
    { id: "seed-1", ingredientId: "eggs", type: "in", quantity: 30, note: "Belanja bahan", createdAt: new Date(Date.now() - DAY * 1.25).toISOString() },
    { id: "seed-2", ingredientId: "eggs", type: "out", quantity: 6, note: "Produksi brownies", createdAt: new Date(Date.now() - DAY * 0.9).toISOString() },
    { id: "seed-3", ingredientId: "sugar", type: "in", quantity: 2, note: "Belanja bahan", createdAt: new Date(Date.now() - DAY * 2).toISOString() },
    { id: "seed-4", ingredientId: "chocolate", type: "out", quantity: 0.8, note: "Produksi brownies", createdAt: new Date(Date.now() - DAY * 0.5).toISOString() },
    { id: "seed-5", ingredientId: "flour", type: "out", quantity: 0.5, note: "Produksi brownies", createdAt: new Date(Date.now() - DAY * 2.5).toISOString() },
    { id: "seed-6", ingredientId: "oil", type: "in", quantity: 1, note: "Belanja bahan", createdAt: new Date(Date.now() - DAY * 3).toISOString() },
    { id: "seed-7", ingredientId: "cocoa", type: "out", quantity: 0.2, note: "Produksi brownies", createdAt: new Date(Date.now() - DAY * 4).toISOString() },
  ],
  recipes: DEFAULT_RECIPES,
  selectedRecipeId: DEFAULT_RECIPES[0].id,
};

export function getStock(ingredient: Ingredient, movements: Movement[]) {
  return movements.reduce((stock, movement) => {
    if (movement.ingredientId !== ingredient.id) return stock;
    return stock + (movement.type === "out" ? -movement.quantity : movement.quantity);
  }, ingredient.openingStock);
}

export function getTrayCapacity(ingredient: Ingredient, stock: number) {
  if (!ingredient.recipePerTray || ingredient.recipePerTray <= 0) return null;
  return Math.max(0, Math.floor(stock / ingredient.recipePerTray + 1e-9));
}

export function getRecipeCapacity(ingredients: Ingredient[], stocks: Map<string, number>, recipe: Recipe) {
  const recipeEntries = Object.entries(recipe.quantities).filter(([, quantity]) => Number.isFinite(quantity) && quantity > 0);
  const missing = recipeEntries.filter(([ingredientId]) => !ingredients.some((ingredient) => ingredient.id === ingredientId)).map(([ingredientId]) => ingredientId);
  const rows = recipeEntries.flatMap(([ingredientId, quantity]) => {
    const ingredient = ingredients.find((item) => item.id === ingredientId);
    if (!ingredient) return [];
    const stock = stocks.get(ingredientId) ?? 0;
    return [{ ingredient, stock, trays: Math.max(0, Math.floor(stock / quantity + 1e-9)) }];
  });
  return { rows, missing, capacity: missing.length ? 0 : rows.length ? Math.min(...rows.map((row) => row.trays)) : null };
}

export function formatQuantity(value: number) {
  return new Intl.NumberFormat("id-ID", { maximumFractionDigits: 3 }).format(value);
}

export function formatDate(value: string) {
  return new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }).format(new Date(value));
}
